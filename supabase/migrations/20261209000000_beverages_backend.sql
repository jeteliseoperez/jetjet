-- Drymunch Beverages: Supabase PostgreSQL schema
-- Applied to project sobahedyoetzjhttenuu on 2026-12-09.
create extension if not exists pgcrypto;
create type public.app_role as enum ('customer','staff','manager','admin');
create type public.product_status as enum ('active','inactive');
create type public.order_status as enum ('pending','processing','completed','cancelled');
create type public.payment_status as enum ('pending','paid','failed','refunded');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text,
  address text,
  role public.app_role not null default 'customer',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.products (
  id uuid primary key default gen_random_uuid(),
  sku text unique,
  name text not null,
  description text not null default '',
  image_url text,
  category text not null default 'Regular',
  price numeric(12,2) not null check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  reorder_level integer not null default 0 check (reorder_level >= 0),
  status public.product_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null default ('ORD-' || upper(substr(encode(gen_random_bytes(6),'hex'),1,10))),
  customer_id uuid not null references public.profiles(id),
  status public.order_status not null default 'pending',
  subtotal numeric(12,2) not null check (subtotal >= 0),
  shipping_fee numeric(12,2) not null default 0 check (shipping_fee >= 0),
  total numeric(12,2) not null check (total >= 0),
  payment_method text not null,
  delivery_address text not null,
  contact_number text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  unit_price numeric(12,2) not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  line_total numeric(12,2) generated always as (unit_price * quantity) stored
);
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  amount numeric(12,2) not null check (amount >= 0),
  method text not null,
  status public.payment_status not null default 'pending',
  reference_number text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.inventory_movements (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  quantity_change integer not null check (quantity_change <> 0),
  movement_type text not null check (movement_type in ('restock','sale','adjustment','return')),
  note text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create table public.staff_profiles (
  id uuid primary key references public.profiles(id) on delete cascade,
  employee_code text unique,
  job_title text,
  hired_at date,
  created_at timestamptz not null default now()
);

create index products_status_category_idx on public.products(status,category);
create index orders_customer_created_idx on public.orders(customer_id,created_at desc);
create index orders_status_created_idx on public.orders(status,created_at desc);
create index order_items_order_idx on public.order_items(order_id);
create index order_items_product_idx on public.order_items(product_id);
create index payments_order_idx on public.payments(order_id);
create index inventory_product_created_idx on public.inventory_movements(product_id,created_at desc);
create index inventory_movements_created_by_idx on public.inventory_movements(created_by);

create function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end; $$;
create trigger profiles_set_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger products_set_updated_at before update on public.products for each row execute function public.set_updated_at();
create trigger orders_set_updated_at before update on public.orders for each row execute function public.set_updated_at();

create function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id,full_name,phone,role)
  values(new.id,coalesce(new.raw_user_meta_data->>'full_name',''),new.raw_user_meta_data->>'phone','customer')
  on conflict(id) do nothing;
  return new;
end; $$;
revoke all on function public.handle_new_user() from public,anon,authenticated;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create schema private;
create function private.current_user_is_staff()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.profiles p where p.id=(select auth.uid())
    and p.is_active=true and p.role in ('admin','manager','staff'));
$$;
revoke all on function private.current_user_is_staff() from public,anon;
grant usage on schema private to authenticated;
grant execute on function private.current_user_is_staff() to authenticated;

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.inventory_movements enable row level security;
alter table public.staff_profiles enable row level security;

create policy "Profiles can be read by owner or staff" on public.profiles for select to authenticated
using(id=(select auth.uid()) or (select private.current_user_is_staff()));
create policy "Users can update own profile" on public.profiles for update to authenticated
using(id=(select auth.uid())) with check(id=(select auth.uid()));
create policy "Staff can manage profiles" on public.profiles for all to authenticated
using((select private.current_user_is_staff())) with check((select private.current_user_is_staff()));
revoke update on public.profiles from authenticated;
grant update(full_name,phone,address) on public.profiles to authenticated;

create policy "Anyone can view active products" on public.products for select to anon,authenticated
using(status='active' or (select private.current_user_is_staff()));
create policy "Staff can insert products" on public.products for insert to authenticated
with check((select private.current_user_is_staff()));
create policy "Staff can update products" on public.products for update to authenticated
using((select private.current_user_is_staff())) with check((select private.current_user_is_staff()));
create policy "Staff can delete products" on public.products for delete to authenticated
using((select private.current_user_is_staff()));

create policy "Customers can view own orders or staff all" on public.orders for select to authenticated
using(customer_id=(select auth.uid()) or (select private.current_user_is_staff()));
create policy "Customers can create own orders" on public.orders for insert to authenticated
with check(customer_id=(select auth.uid()));
create policy "Staff can update orders" on public.orders for update to authenticated
using((select private.current_user_is_staff())) with check((select private.current_user_is_staff()));

create policy "Order items visible to order owner or staff" on public.order_items for select to authenticated
using(exists(select 1 from public.orders o where o.id=order_id and
  (o.customer_id=(select auth.uid()) or (select private.current_user_is_staff()))));
create policy "Customers can add items to own orders" on public.order_items for insert to authenticated
with check(exists(select 1 from public.orders o where o.id=order_id and o.customer_id=(select auth.uid())));
create policy "Staff can manage order items" on public.order_items for all to authenticated
using((select private.current_user_is_staff())) with check((select private.current_user_is_staff()));

create policy "Payments visible to owner or staff" on public.payments for select to authenticated
using(exists(select 1 from public.orders o where o.id=order_id and
  (o.customer_id=(select auth.uid()) or (select private.current_user_is_staff()))));
create policy "Staff can manage payments" on public.payments for all to authenticated
using((select private.current_user_is_staff())) with check((select private.current_user_is_staff()));
create policy "Staff can view inventory movements" on public.inventory_movements for select to authenticated
using((select private.current_user_is_staff()));
create policy "Staff can create inventory movements" on public.inventory_movements for insert to authenticated
with check((select private.current_user_is_staff()));
create policy "Staff can manage staff profiles" on public.staff_profiles for all to authenticated
using((select private.current_user_is_staff())) with check((select private.current_user_is_staff()));

grant usage on schema public to anon,authenticated;
grant select on public.products to anon,authenticated;
grant select,insert,update,delete on public.profiles,public.products,public.orders,public.order_items,
  public.payments,public.inventory_movements,public.staff_profiles to authenticated;

create function public.place_customer_order(
  p_items jsonb,p_payment_method text,p_delivery_address text,p_contact_number text,p_notes text default null
)
returns table(order_id uuid,order_number text,total numeric)
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid(); v_order_id uuid; v_order_number text;
  v_subtotal numeric(12,2):=0; v_item jsonb; v_product public.products%rowtype;
  v_qty integer; v_shipping numeric(12,2);
begin
  if v_uid is null then raise exception 'Sign in before placing an order.'; end if;
  if jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'Your cart is empty.'; end if;
  if (select count(*) from jsonb_array_elements(p_items)) <>
     (select count(distinct value->>'product_id') from jsonb_array_elements(p_items))
  then raise exception 'Duplicate cart items are not allowed.'; end if;
  if coalesce(trim(p_delivery_address),'')='' or coalesce(trim(p_payment_method),'')='' then
    raise exception 'Delivery address and payment method are required.'; end if;
  for v_item in select value from jsonb_array_elements(p_items) loop
    v_qty:=(v_item->>'quantity')::integer;
    if v_qty<=0 then raise exception 'Invalid item quantity.'; end if;
    select * into v_product from public.products
      where id=(v_item->>'product_id')::uuid and status='active' for update;
    if not found then raise exception 'A product in your cart is unavailable.'; end if;
    if v_product.stock<v_qty then raise exception 'Insufficient stock for %.',v_product.name; end if;
    v_subtotal:=v_subtotal+(v_product.price*v_qty);
  end loop;
  v_shipping:=case when v_subtotal>=500 then 0 else 60 end;
  insert into public.orders(customer_id,subtotal,shipping_fee,total,payment_method,delivery_address,contact_number,notes)
  values(v_uid,v_subtotal,v_shipping,v_subtotal+v_shipping,p_payment_method,p_delivery_address,p_contact_number,p_notes)
  returning id,orders.order_number into v_order_id,v_order_number;
  for v_item in select value from jsonb_array_elements(p_items) loop
    v_qty:=(v_item->>'quantity')::integer;
    select * into v_product from public.products where id=(v_item->>'product_id')::uuid for update;
    insert into public.order_items(order_id,product_id,product_name,unit_price,quantity)
      values(v_order_id,v_product.id,v_product.name,v_product.price,v_qty);
    update public.products set stock=stock-v_qty where id=v_product.id;
    insert into public.inventory_movements(product_id,quantity_change,movement_type,note,created_by)
      values(v_product.id,-v_qty,'sale','Order '||v_order_number,v_uid);
  end loop;
  insert into public.payments(order_id,amount,method,status)
    values(v_order_id,v_subtotal+v_shipping,p_payment_method,'pending');
  return query select v_order_id,v_order_number,v_subtotal+v_shipping;
end; $$;
revoke all on function public.place_customer_order(jsonb,text,text,text,text) from public,anon;
grant execute on function public.place_customer_order(jsonb,text,text,text,text) to authenticated;

-- Atomic inventory adjustment used by the admin inventory screen.
create or replace function public.adjust_product_stock(
  p_product_id uuid,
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
  v_new_stock integer;
  v_uid uuid := auth.uid();
  v_updated integer;
begin
  if v_uid is null then
    raise exception 'Sign in before changing inventory.';
  end if;
  if p_quantity_change = 0 then
    raise exception 'A stock change cannot be zero.';
  end if;
  if p_movement_type not in ('restock', 'adjustment') then
    raise exception 'Invalid inventory movement type.';
  end if;
  if p_movement_type = 'restock' and p_quantity_change < 0 then
    raise exception 'A restock quantity must be positive.';
  end if;

  update public.products
  set stock = stock + p_quantity_change
  where id = p_product_id
    and stock + p_quantity_change >= 0
  returning stock into v_new_stock;

  get diagnostics v_updated = row_count;
  if v_updated = 0 then
    raise exception 'Product not found or the adjustment would make stock negative.';
  end if;

  insert into public.inventory_movements(
    product_id, quantity_change, movement_type, note, created_by
  ) values (
    p_product_id, p_quantity_change, p_movement_type, nullif(trim(p_note), ''), v_uid
  );
end;
$$;

revoke all on function public.adjust_product_stock(uuid, integer, text, text) from public, anon;
grant execute on function public.adjust_product_stock(uuid, integer, text, text) to authenticated;
