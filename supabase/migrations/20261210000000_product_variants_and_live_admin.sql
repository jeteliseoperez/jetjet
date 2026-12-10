-- Drymunch: live product variants, pack sizes and admin account actions.
-- The database was updated directly during development; this migration records
-- the same schema/functions so a fresh setup can recreate the working backend.

alter table public.profiles add column if not exists email text;

update public.profiles p
set email = u.email
from auth.users u
where u.id = p.id and p.email is distinct from u.email;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles(id, full_name, phone, email, role)
  values(
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name',''),
    new.raw_user_meta_data->>'phone',
    new.email,
    'customer'
  )
  on conflict(id) do update set email = excluded.email;
  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;

create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  label text not null,
  weight_grams numeric(12,3),
  price numeric(12,2) not null check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint product_variants_product_label_key unique(product_id, label),
  constraint product_variants_weight_positive check (weight_grams is null or weight_grams > 0)
);

alter table public.order_items
  add column if not exists variant_id uuid references public.product_variants(id) on delete set null;
alter table public.order_items
  add column if not exists variant_label text not null default 'Standard unit';
alter table public.order_items
  add column if not exists weight_grams numeric(12,3);

alter table public.product_variants enable row level security;

drop policy if exists "Anyone can view active product variants" on public.product_variants;
create policy "Anyone can view active product variants"
on public.product_variants for select to anon, authenticated
using (
  (
    is_active and exists (
      select 1 from public.products p
      where p.id = product_variants.product_id and p.status = 'active'
    )
  )
  or (select private.current_user_is_staff())
);

drop policy if exists "Staff can manage product variants" on public.product_variants;
create policy "Staff can manage product variants"
on public.product_variants for all to authenticated
using ((select private.current_user_is_staff()))
with check ((select private.current_user_is_staff()));

grant select on public.product_variants to anon, authenticated;
grant insert, update, delete on public.product_variants to authenticated;

create or replace function public.sync_product_variant_totals()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_product_id uuid;
begin
  if tg_op = 'DELETE' then
    v_product_id := old.product_id;
  else
    v_product_id := new.product_id;
  end if;

  update public.products p
  set stock = coalesce((
        select sum(pv.stock)::integer
        from public.product_variants pv
        where pv.product_id = v_product_id
      ), 0),
      price = coalesce((
        select min(pv.price)
        from public.product_variants pv
        where pv.product_id = v_product_id and pv.is_active = true
      ), p.price)
  where p.id = v_product_id;

  if tg_op = 'DELETE' then return old; else return new; end if;
end;
$$;

drop trigger if exists product_variants_sync_totals on public.product_variants;
create trigger product_variants_sync_totals
after insert or update or delete on public.product_variants
for each row execute function public.sync_product_variant_totals();

create or replace function public.save_product_with_variants(
  p_product_id uuid,
  p_sku text,
  p_name text,
  p_description text,
  p_image_url text,
  p_category text,
  p_reorder_level integer,
  p_status text,
  p_variants jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_product_id uuid;
  v_variant jsonb;
  v_variant_id uuid;
  v_keep_ids uuid[] := array[]::uuid[];
  v_label text;
  v_weight numeric;
  v_price numeric;
  v_stock integer;
begin
  if not (select private.current_user_is_staff()) then
    raise exception 'Only staff can manage products.';
  end if;
  if coalesce(trim(p_name), '') = '' then raise exception 'Product name is required.'; end if;
  if p_reorder_level < 0 then raise exception 'Reorder level cannot be negative.'; end if;
  if jsonb_typeof(p_variants) <> 'array' or jsonb_array_length(p_variants) = 0 then
    raise exception 'Add at least one package or size option.';
  end if;
  if p_status not in ('active','inactive') then raise exception 'Invalid product status.'; end if;

  if p_product_id is null then
    insert into public.products(sku,name,description,image_url,category,price,stock,reorder_level,status)
    values(
      nullif(trim(p_sku),''), trim(p_name), coalesce(p_description,''),
      nullif(trim(p_image_url),''), coalesce(nullif(trim(p_category),''),'Regular'),
      0, 0, p_reorder_level, p_status::public.product_status
    )
    returning id into v_product_id;
  else
    update public.products
    set name=trim(p_name),
        description=coalesce(p_description,''),
        image_url=nullif(trim(p_image_url),''),
        category=coalesce(nullif(trim(p_category),''),'Regular'),
        reorder_level=p_reorder_level,
        status=p_status::public.product_status
    where id=p_product_id
    returning id into v_product_id;
    if v_product_id is null then raise exception 'Product not found.'; end if;
  end if;

  for v_variant in select value from jsonb_array_elements(p_variants)
  loop
    v_label := trim(coalesce(v_variant->>'label',''));
    v_weight := nullif(v_variant->>'weight_grams','')::numeric;
    v_price := (v_variant->>'price')::numeric;
    v_stock := (v_variant->>'stock')::integer;

    if v_label = '' then raise exception 'Every size option needs a label.'; end if;
    if v_price < 0 or v_stock < 0 or (v_weight is not null and v_weight <= 0) then
      raise exception 'Price and stock must be zero or more; weight must be positive when supplied.';
    end if;

    v_variant_id := nullif(v_variant->>'id','')::uuid;
    if v_variant_id is not null then
      update public.product_variants
      set label=v_label,
          weight_grams=v_weight,
          price=v_price,
          stock=v_stock,
          is_active=coalesce((v_variant->>'is_active')::boolean,true)
      where id=v_variant_id and product_id=v_product_id
      returning id into v_variant_id;
    end if;

    if v_variant_id is null then
      insert into public.product_variants(product_id,label,weight_grams,price,stock,is_active)
      values(v_product_id,v_label,v_weight,v_price,v_stock,true)
      returning id into v_variant_id;
    end if;

    v_keep_ids := array_append(v_keep_ids,v_variant_id);
  end loop;

  delete from public.product_variants
  where product_id=v_product_id and not (id = any(v_keep_ids));

  return v_product_id;
end;
$$;

revoke all on function public.save_product_with_variants(uuid,text,text,text,text,text,integer,text,jsonb) from public, anon;
grant execute on function public.save_product_with_variants(uuid,text,text,text,text,text,integer,text,jsonb) to authenticated;

create or replace function public.adjust_product_variant_stock(
  p_variant_id uuid,
  p_quantity_change integer,
  p_movement_type text,
  p_note text default null
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_product_id uuid;
  v_label text;
  v_updated integer;
begin
  if not (select private.current_user_is_staff()) then raise exception 'Only staff can adjust inventory.'; end if;
  if p_quantity_change = 0 then raise exception 'Stock adjustment cannot be zero.'; end if;
  if p_movement_type not in ('restock','adjustment') then raise exception 'Invalid movement type.'; end if;
  if p_movement_type='restock' and p_quantity_change < 0 then raise exception 'Restock quantity must be positive.'; end if;

  update public.product_variants
  set stock=stock+p_quantity_change
  where id=p_variant_id and stock+p_quantity_change >= 0
  returning product_id,label into v_product_id,v_label;

  get diagnostics v_updated = row_count;
  if v_updated=0 then raise exception 'Variant not found or stock cannot be negative.'; end if;

  insert into public.inventory_movements(product_id,quantity_change,movement_type,note,created_by)
  values(
    v_product_id,
    p_quantity_change,
    p_movement_type,
    concat(v_label, case when coalesce(trim(p_note),'')='' then '' else ' — '||trim(p_note) end),
    (select auth.uid())
  );
end;
$$;

revoke all on function public.adjust_product_variant_stock(uuid,integer,text,text) from public, anon;
grant execute on function public.adjust_product_variant_stock(uuid,integer,text,text) to authenticated;

create or replace function public.place_customer_order(
  p_items jsonb,
  p_payment_method text,
  p_delivery_address text,
  p_contact_number text,
  p_notes text default null
)
returns table(order_id uuid, order_number text, total numeric)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_order_id uuid;
  v_order_number text;
  v_subtotal numeric(12,2) := 0;
  v_item jsonb;
  v_product public.products%rowtype;
  v_variant public.product_variants%rowtype;
  v_qty integer;
  v_shipping numeric(12,2);
begin
  if v_uid is null then raise exception 'Sign in before placing an order.'; end if;
  if not exists (
    select 1 from public.profiles p
    where p.id = v_uid and p.is_active = true and p.role = 'customer'
  ) then
    raise exception 'An active customer account is required to place an order.';
  end if;
  if jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'Your cart is empty.'; end if;
  if p_payment_method not in ('GCash','Cash on Delivery') then raise exception 'Choose GCash or Cash on Delivery.'; end if;
  if (
    select count(*) from jsonb_array_elements(p_items)
  ) <> (
    select count(distinct value->>'variant_id') from jsonb_array_elements(p_items)
  ) then
    raise exception 'Duplicate cart options are not allowed.';
  end if;
  if coalesce(trim(p_delivery_address),'')='' or coalesce(trim(p_contact_number),'')='' then
    raise exception 'Delivery address and contact number are required.';
  end if;

  for v_item in select value from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'quantity')::integer;
    if v_qty<=0 then raise exception 'Invalid quantity.'; end if;

    select pv.* into v_variant
    from public.product_variants pv
    join public.products p on p.id=pv.product_id
    where pv.id=(v_item->>'variant_id')::uuid
      and pv.product_id=(v_item->>'product_id')::uuid
      and pv.is_active=true
      and p.status='active'
    for update of pv;

    if not found then raise exception 'A selected product size is unavailable.'; end if;
    if v_variant.stock<v_qty then raise exception 'Insufficient stock for % (%).',v_variant.label,v_variant.stock; end if;
    v_subtotal := v_subtotal+(v_variant.price*v_qty);
  end loop;

  v_shipping := case when v_subtotal>=500 then 0 else 60 end;
  insert into public.orders(customer_id,subtotal,shipping_fee,total,payment_method,delivery_address,contact_number,notes)
  values(v_uid,v_subtotal,v_shipping,v_subtotal+v_shipping,p_payment_method,trim(p_delivery_address),trim(p_contact_number),p_notes)
  returning id,orders.order_number into v_order_id,v_order_number;

  for v_item in select value from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'quantity')::integer;
    select pv.* into v_variant
    from public.product_variants pv
    where pv.id=(v_item->>'variant_id')::uuid
    for update;

    select * into v_product from public.products where id=v_variant.product_id;

    insert into public.order_items(order_id,product_id,variant_id,product_name,variant_label,weight_grams,unit_price,quantity)
    values(v_order_id,v_product.id,v_variant.id,v_product.name,v_variant.label,v_variant.weight_grams,v_variant.price,v_qty);

    update public.product_variants set stock=stock-v_qty where id=v_variant.id;

    insert into public.inventory_movements(product_id,quantity_change,movement_type,note,created_by)
    values(v_product.id,-v_qty,'sale','Order '||v_order_number||' — '||v_variant.label,v_uid);
  end loop;

  insert into public.payments(order_id,amount,method,status)
  values(v_order_id,v_subtotal+v_shipping,p_payment_method,'pending');

  return query select v_order_id,v_order_number,v_subtotal+v_shipping;
end;
$$;

revoke all on function public.place_customer_order(jsonb,text,text,text,text) from public, anon;
grant execute on function public.place_customer_order(jsonb,text,text,text,text) to authenticated;

create or replace function public.admin_update_order_status(
  p_order_id uuid,
  p_status public.order_status
)
returns void
language plpgsql
security invoker
set search_path = ''
as $
declare
  v_uid uuid := auth.uid();
  v_old_status public.order_status;
  v_item record;
  v_product_id uuid;
  v_updated integer;
begin
  if v_uid is null or not (select private.current_user_is_staff()) then
    raise exception 'Only signed-in staff can update orders.';
  end if;

  select status into v_old_status
  from public.orders
  where id = p_order_id
  for update;

  if not found then raise exception 'Order not found.'; end if;
  if v_old_status = p_status then return; end if;

  if p_status = 'cancelled' and v_old_status <> 'cancelled' then
    for v_item in
      select variant_id, quantity, product_name, variant_label
      from public.order_items
      where order_id = p_order_id
    loop
      if v_item.variant_id is null then continue; end if;

      update public.product_variants
      set stock = stock + v_item.quantity
      where id = v_item.variant_id
      returning product_id into v_product_id;

      get diagnostics v_updated = row_count;
      if v_updated > 0 then
        insert into public.inventory_movements(
          product_id, quantity_change, movement_type, note, created_by
        ) values (
          v_product_id,
          v_item.quantity,
          'return',
          'Cancelled order — ' || coalesce(v_item.product_name,'Product') || ' — ' || coalesce(v_item.variant_label,'Pack'),
          v_uid
        );
      end if;
    end loop;

  elsif v_old_status = 'cancelled' and p_status <> 'cancelled' then
    for v_item in
      select variant_id, quantity, product_name, variant_label
      from public.order_items
      where order_id = p_order_id
    loop
      if v_item.variant_id is null then
        raise exception 'This older order has no saved pack reference and cannot be reopened automatically.';
      end if;

      update public.product_variants
      set stock = stock - v_item.quantity
      where id = v_item.variant_id
        and stock >= v_item.quantity
      returning product_id into v_product_id;

      get diagnostics v_updated = row_count;
      if v_updated = 0 then
        raise exception 'Not enough stock to reopen order: % — %.',
          coalesce(v_item.product_name,'Product'),
          coalesce(v_item.variant_label,'Pack');
      end if;

      insert into public.inventory_movements(
        product_id, quantity_change, movement_type, note, created_by
      ) values (
        v_product_id,
        -v_item.quantity,
        'sale',
        'Reopened order — ' || coalesce(v_item.product_name,'Product') || ' — ' || coalesce(v_item.variant_label,'Pack'),
        v_uid
      );
    end loop;
  end if;

  update public.orders
  set status = p_status
  where id = p_order_id;
end;
$;

revoke all on function public.admin_update_order_status(uuid,public.order_status) from public, anon;
grant execute on function public.admin_update_order_status(uuid,public.order_status) to authenticated;

create or replace function public.admin_update_account_access(
  p_user_id uuid,
  p_role public.app_role,
  p_is_active boolean
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'Sign in first.'; end if;
  if not exists (
    select 1 from public.profiles
    where id=v_uid and role='admin' and is_active=true
  ) then
    raise exception 'Only an active administrator can change account access.';
  end if;
  if p_user_id=v_uid and (p_role<>'admin' or p_is_active=false) then
    raise exception 'You cannot remove or deactivate your own administrator account.';
  end if;
  update public.profiles set role=p_role,is_active=p_is_active where id=p_user_id;
  if not found then raise exception 'Account not found.'; end if;
end;
$$;

revoke all on function public.admin_update_account_access(uuid,public.app_role,boolean) from public, anon;
grant execute on function public.admin_update_account_access(uuid,public.app_role,boolean) to authenticated;

grant select on public.profiles to authenticated;
grant update(full_name,phone,address,email) on public.profiles to authenticated;
