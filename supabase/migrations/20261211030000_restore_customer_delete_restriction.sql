-- Restore the original restriction: customer profiles with existing orders
-- cannot be removed until their sales history is handled separately.
alter table public.orders
  drop constraint if exists orders_customer_id_fkey;

alter table public.orders
  add constraint orders_customer_id_fkey
  foreign key (customer_id)
  references public.profiles(id)
  on delete no action;
