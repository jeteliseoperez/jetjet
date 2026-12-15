DROP TRIGGER IF EXISTS orders_capture_status_history ON public.orders;
DROP FUNCTION IF EXISTS private.capture_beverages_order_status_history();
DROP TABLE IF EXISTS public.order_status_history;
