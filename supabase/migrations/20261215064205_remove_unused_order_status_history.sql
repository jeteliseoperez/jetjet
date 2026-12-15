-- Remove the unused order status history feature.
-- Keep the regular order actor and updated_at triggers in place.
drop trigger if exists orders_capture_status_history on public.orders;
drop function if exists private.capture_beverages_order_status_history();
drop table if exists public.order_status_history;
