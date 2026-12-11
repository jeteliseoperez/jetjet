-- Add distinct management roles for the Drymunch staff portal.
alter type public.app_role rename value 'manager' to 'sales_manager';
alter type public.app_role add value 'inventory_manager';
