-- Allow administrators and inventory managers to manually activate or deactivate
-- products without changing their stock, variants, archive state, or order history.
create or replace function public.set_product_status(
  p_product_id uuid,
  p_status text
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if not (select private.current_user_has_role(array['admin', 'inventory_manager'])) then
    raise exception 'Only administrators and inventory managers can change product status.';
  end if;

  if p_status is null or p_status not in ('active', 'inactive') then
    raise exception 'Product status must be active or inactive.';
  end if;

  update public.products
  set status = p_status::public.product_status
  where id = p_product_id
    and is_archived = false;

  if not found then
    raise exception 'Product not found or archived. Restore the product before changing its status.';
  end if;
end;
$$;

revoke all on function public.set_product_status(uuid, text) from public, anon;
grant execute on function public.set_product_status(uuid, text) to authenticated;

-- Public visitors and customers may only read variants of active, non-archived products.
drop policy if exists "Anyone can view active product variants" on public.product_variants;
create policy "Anyone can view active product variants"
on public.product_variants
for select
to anon, authenticated
using (
  (
    is_active
    and exists (
      select 1
      from public.products p
      where p.id = product_variants.product_id
        and p.status = 'active'
        and p.is_archived = false
    )
  )
  or (select private.current_user_is_staff())
);

-- Recheck and lock both the variant and its parent product before accepting checkout.
-- This prevents a product from being deactivated or archived between validation
-- and order creation, and blocks stale carts containing unavailable products.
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
  if v_uid is null then
    raise exception 'Sign in before placing an order.';
  end if;

  if not exists (
    select 1 from public.profiles p
    where p.id = v_uid
      and p.is_active = true
      and p.role = 'customer'
  ) then
    raise exception 'An active customer account is required to place an order.';
  end if;

  if jsonb_typeof(p_items) is distinct from 'array' then
    raise exception 'Your cart is empty.';
  end if;
  if jsonb_array_length(p_items) = 0 then
    raise exception 'Your cart is empty.';
  end if;

  if p_payment_method <> 'Cash on Delivery' then
    raise exception 'Only Cash on Delivery is currently accepted.';
  end if;

  if (
    select count(*) from jsonb_array_elements(p_items)
  ) <> (
    select count(distinct value->>'variant_id') from jsonb_array_elements(p_items)
  ) then
    raise exception 'Duplicate cart options are not allowed.';
  end if;

  if coalesce(trim(p_delivery_address), '') = ''
     or coalesce(trim(p_contact_number), '') = '' then
    raise exception 'Delivery address and contact number are required.';
  end if;

  for v_item in select value from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'quantity')::integer;
    if v_qty <= 0 then
      raise exception 'Invalid quantity.';
    end if;

    select pv.* into v_variant
    from public.product_variants pv
    join public.products p on p.id = pv.product_id
    where pv.id = (v_item->>'variant_id')::uuid
      and pv.product_id = (v_item->>'product_id')::uuid
      and pv.is_active = true
      and p.status = 'active'
      and p.is_archived = false
    for update of pv, p;

    if not found then
      raise exception 'A selected product size is unavailable.';
    end if;
    if v_variant.stock < v_qty then
      raise exception 'Insufficient stock for % (%).', v_variant.label, v_variant.stock;
    end if;

    v_subtotal := v_subtotal + (v_variant.price * v_qty);
  end loop;

  v_shipping := case when v_subtotal >= 500 then 0 else 60 end;

  insert into public.orders(
    customer_id, subtotal, shipping_fee, total, payment_method,
    delivery_address, contact_number, notes
  )
  values (
    v_uid, v_subtotal, v_shipping, v_subtotal + v_shipping, p_payment_method,
    trim(p_delivery_address), trim(p_contact_number), p_notes
  )
  returning id, orders.order_number into v_order_id, v_order_number;

  for v_item in select value from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'quantity')::integer;

    select pv.* into v_variant
    from public.product_variants pv
    where pv.id = (v_item->>'variant_id')::uuid
    for update;

    select * into v_product
    from public.products
    where id = v_variant.product_id;

    insert into public.order_items(
      order_id, product_id, variant_id, product_name, variant_label,
      weight_grams, unit_price, quantity
    )
    values (
      v_order_id, v_product.id, v_variant.id, v_product.name, v_variant.label,
      v_variant.weight_grams, v_variant.price, v_qty
    );

    update public.product_variants
    set stock = stock - v_qty
    where id = v_variant.id;

    insert into public.inventory_movements(
      product_id, quantity_change, movement_type, note, created_by
    )
    values (
      v_product.id, -v_qty, 'sale',
      'Order ' || v_order_number || ' — ' || v_variant.label,
      v_uid
    );
  end loop;

  insert into public.payments(order_id, amount, method, status)
  values (v_order_id, v_subtotal + v_shipping, p_payment_method, 'pending');

  return query select v_order_id, v_order_number, v_subtotal + v_shipping;
end;
$$;

revoke all on function public.place_customer_order(jsonb, text, text, text, text) from public, anon;
grant execute on function public.place_customer_order(jsonb, text, text, text, text) to authenticated;
