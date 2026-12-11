-- Permanently deleting a customer Auth user removes that customer's entire sales history.
-- profiles.id already cascades from auth.users. This adds the next cascade in the chain:
-- auth.users -> profiles -> orders -> order_items/payments.
alter table public.orders
  drop constraint if exists orders_customer_id_fkey;

alter table public.orders
  add constraint orders_customer_id_fkey
  foreign key (customer_id)
  references public.profiles(id)
  on delete cascade;
