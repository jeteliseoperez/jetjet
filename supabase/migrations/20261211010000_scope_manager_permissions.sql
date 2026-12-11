-- Scope management data and actions to the correct staff role.
update public.profiles set role = 'sales_manager' where role::text = 'staff';

create or replace function private.current_user_has_role(p_roles text[])
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid())
      and p.is_active = true
      and p.role::text = any(p_roles)
  );
$$;
revoke all on function private.current_user_has_role(text[]) from public, anon;
grant execute on function private.current_user_has_role(text[]) to authenticated;

-- Legacy inventory RPCs use this helper; Sales Managers are deliberately excluded.
create or replace function private.current_user_is_staff()
returns boolean language sql stable security definer set search_path = ''
as $$ select private.current_user_has_role(array['admin','inventory_manager']); $$;
revoke all on function private.current_user_is_staff() from public, anon;
grant execute on function private.current_user_is_staff() to authenticated;

-- Profiles: admins manage all accounts; sales managers can view/update customer profiles.
drop policy if exists "Profiles can be read by owner or staff" on public.profiles;
drop policy if exists "Staff can manage profiles" on public.profiles;
create policy "Profiles visible to owner admin or sales manager"
on public.profiles for select to authenticated
using (
  id = (select auth.uid())
  or (select private.current_user_has_role(array['admin']))
  or (role::text = 'customer' and (select private.current_user_has_role(array['sales_manager'])))
);
create policy "Admins manage profiles" on public.profiles for all to authenticated
using ((select private.current_user_has_role(array['admin'])))
with check ((select private.current_user_has_role(array['admin'])));
create policy "Sales managers update customer profiles" on public.profiles for update to authenticated
using (role::text = 'customer' and (select private.current_user_has_role(array['sales_manager'])))
with check (role::text = 'customer' and (select private.current_user_has_role(array['sales_manager'])));

-- Products and variants: admin and inventory manager only.
drop policy if exists "Staff can insert products" on public.products;
drop policy if exists "Staff can update products" on public.products;
drop policy if exists "Staff can delete products" on public.products;
create policy "Inventory roles insert products" on public.products for insert to authenticated
with check ((select private.current_user_has_role(array['admin','inventory_manager'])));
create policy "Inventory roles update products" on public.products for update to authenticated
using ((select private.current_user_has_role(array['admin','inventory_manager'])))
with check ((select private.current_user_has_role(array['admin','inventory_manager'])));
create policy "Inventory roles delete products" on public.products for delete to authenticated
using ((select private.current_user_has_role(array['admin','inventory_manager'])));

drop policy if exists "Staff can manage product variants" on public.product_variants;
create policy "Inventory roles manage product variants" on public.product_variants for all to authenticated
using ((select private.current_user_has_role(array['admin','inventory_manager'])))
with check ((select private.current_user_has_role(array['admin','inventory_manager'])));

-- Sales records: admin and sales manager only.
drop policy if exists "Customers can view own orders or staff all" on public.orders;
drop policy if exists "Staff can update orders" on public.orders;
create policy "Customers and sales roles view orders" on public.orders for select to authenticated
using (customer_id = (select auth.uid()) or (select private.current_user_has_role(array['admin','sales_manager'])));
create policy "Sales roles update orders" on public.orders for update to authenticated
using ((select private.current_user_has_role(array['admin','sales_manager'])))
with check ((select private.current_user_has_role(array['admin','sales_manager'])));

drop policy if exists "Order items visible to order owner or staff" on public.order_items;
drop policy if exists "Staff can manage order items" on public.order_items;
create policy "Order items visible to owner and sales roles" on public.order_items for select to authenticated
using (
  exists (
    select 1 from public.orders o
    where o.id = order_items.order_id
      and (o.customer_id = (select auth.uid()) or (select private.current_user_has_role(array['admin','sales_manager'])))
  )
);
create policy "Admins manage order items" on public.order_items for all to authenticated
using ((select private.current_user_has_role(array['admin'])))
with check ((select private.current_user_has_role(array['admin'])));

drop policy if exists "Payments visible to owner or staff" on public.payments;
drop policy if exists "Staff can manage payments" on public.payments;
create policy "Payments visible to owner and sales roles" on public.payments for select to authenticated
using (
  exists (
    select 1 from public.orders o
    where o.id = payments.order_id
      and (o.customer_id = (select auth.uid()) or (select private.current_user_has_role(array['admin','sales_manager'])))
  )
);
create policy "Sales roles update payments" on public.payments for update to authenticated
using ((select private.current_user_has_role(array['admin','sales_manager'])))
with check ((select private.current_user_has_role(array['admin','sales_manager'])));
create policy "Admins manage payments" on public.payments for all to authenticated
using ((select private.current_user_has_role(array['admin'])))
with check ((select private.current_user_has_role(array['admin'])));

-- Inventory history: admin and inventory manager only.
drop policy if exists "Staff can view inventory movements" on public.inventory_movements;
drop policy if exists "Staff can create inventory movements" on public.inventory_movements;
create policy "Inventory roles view movements" on public.inventory_movements for select to authenticated
using ((select private.current_user_has_role(array['admin','inventory_manager'])));
create policy "Inventory roles create movements" on public.inventory_movements for insert to authenticated
with check ((select private.current_user_has_role(array['admin','inventory_manager'])));

drop policy if exists "Staff can manage staff profiles" on public.staff_profiles;
create policy "Admins manage staff profiles" on public.staff_profiles for all to authenticated
using ((select private.current_user_has_role(array['admin'])))
with check ((select private.current_user_has_role(array['admin'])));

-- Sales Managers can update order status; Inventory Managers cannot.
create or replace function public.admin_update_order_status(
  p_order_id uuid,
  p_status public.order_status
)
returns void language plpgsql security invoker set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_old_status public.order_status;
  v_item record;
  v_product_id uuid;
  v_updated integer;
begin
  if v_uid is null or not (select private.current_user_has_role(array['admin','sales_manager'])) then
    raise exception 'Only administrators and sales managers can update orders.';
  end if;
  select status into v_old_status from public.orders where id=p_order_id for update;
  if not found then raise exception 'Order not found.'; end if;
  if v_old_status = p_status then return; end if;

  if p_status = 'cancelled' and v_old_status <> 'cancelled' then
    for v_item in select variant_id, quantity, product_name, variant_label from public.order_items where order_id=p_order_id loop
      if v_item.variant_id is null then continue; end if;
      update public.product_variants set stock=stock+v_item.quantity
      where id=v_item.variant_id returning product_id into v_product_id;
      get diagnostics v_updated = row_count;
      if v_updated > 0 then
        insert into public.inventory_movements(product_id,quantity_change,movement_type,note,created_by)
        values(v_product_id,v_item.quantity,'return',
          'Cancelled order — '||coalesce(v_item.product_name,'Product')||' — '||coalesce(v_item.variant_label,'Pack'),v_uid);
      end if;
    end loop;
  elsif v_old_status = 'cancelled' and p_status <> 'cancelled' then
    for v_item in select variant_id, quantity, product_name, variant_label from public.order_items where order_id=p_order_id loop
      if v_item.variant_id is null then
        raise exception 'This older order has no saved pack reference and cannot be reopened automatically.';
      end if;
      update public.product_variants set stock=stock-v_item.quantity
      where id=v_item.variant_id and stock>=v_item.quantity returning product_id into v_product_id;
      get diagnostics v_updated = row_count;
      if v_updated=0 then
        raise exception 'Not enough stock to reopen order: % — %.',
          coalesce(v_item.product_name,'Product'),coalesce(v_item.variant_label,'Pack');
      end if;
      insert into public.inventory_movements(product_id,quantity_change,movement_type,note,created_by)
      values(v_product_id,-v_item.quantity,'sale',
        'Reopened order — '||coalesce(v_item.product_name,'Product')||' — '||coalesce(v_item.variant_label,'Pack'),v_uid);
    end loop;
  end if;
  update public.orders set status=p_status where id=p_order_id;
end;
$$;
revoke all on function public.admin_update_order_status(uuid,public.order_status) from public, anon;
grant execute on function public.admin_update_order_status(uuid,public.order_status) to authenticated;
