-- Automatically archive products when their combined variant stock reaches zero.
-- The database trigger covers checkout, inventory adjustments, cancellations,
-- restocks, and product variant edits.

create or replace function public.sync_product_variant_totals()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_product_id uuid;
  v_total_stock integer;
begin
  if tg_op = 'DELETE' then
    v_product_id := old.product_id;
  else
    v_product_id := new.product_id;
  end if;

  select coalesce(sum(pv.stock)::integer, 0)
  into v_total_stock
  from public.product_variants pv
  where pv.product_id = v_product_id;

  update public.products p
  set stock = v_total_stock,
      price = coalesce((
        select min(pv.price)
        from public.product_variants pv
        where pv.product_id = v_product_id and pv.is_active = true
      ), p.price),
      is_archived = case when v_total_stock = 0 then true else p.is_archived end
  where p.id = v_product_id;

  if tg_op = 'DELETE' then return old; else return new; end if;
end;
$$;

create or replace function public.prevent_restore_of_out_of_stock_product()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_total_stock integer;
begin
  if old.is_archived = true and new.is_archived = false then
    select coalesce(sum(pv.stock)::integer, 0)
    into v_total_stock
    from public.product_variants pv
    where pv.product_id = old.id;

    if v_total_stock = 0 then
      raise exception 'This product cannot be restored because its total stock is 0. Restock it first.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists products_prevent_out_of_stock_restore on public.products;
create trigger products_prevent_out_of_stock_restore
before update of is_archived on public.products
for each row execute function public.prevent_restore_of_out_of_stock_product();

update public.products p
set is_archived = true
where p.is_archived = false
  and not exists (
    select 1 from public.product_variants pv
    where pv.product_id = p.id and pv.stock > 0
  );
