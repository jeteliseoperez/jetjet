# Drymunch — Beverages Organization

This repository contains the Drymunch customer storefront and admin portal. Supabase stores customer accounts, products, pack sizes, orders, payments, and inventory. Demo product seed data has been removed; the catalog starts empty until an administrator adds products.

## Supabase project

- Project ref: `sobahedyoetzjhttenuu`
- Project URL: `https://sobahedyoetzjhttenuu.supabase.co`
- PostgreSQL schema: `public`

Database migrations:

- `supabase/migrations/20261209000000_beverages_backend.sql` — base profiles, products, orders, payments, inventory, RLS policies, and checkout.
- `supabase/migrations/20261210000000_product_variants_and_live_admin.sql` — product pack/weight options, variant-level stock, live admin access, and GCash/Cash on Delivery checkout.

The migrations contain no demo product inserts.

## Local setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local`.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` using the values from Supabase Dashboard → Project Settings → API Keys.
4. Run `npm run typecheck` to check TypeScript.
5. Run `npm run dev`.

Never put a Supabase service-role or secret key in frontend environment variables.

## Product and order workflow

An administrator adds products from **Admin → Products → Add Product**. Each product needs at least one pack or size option. Options can be labelled as 100 g, 250 g, 500 g, 1 kg, per bottle, or another unit. Each option has its own price and stock quantity.

Customers choose the available option on the product page, add it to the cart, and check out using **GCash** or **Cash on Delivery**. Online GCash collection is not automated by this prototype; the order/payment is recorded as pending for admin follow-up. Checkout validates price and availability in the database, writes the order and item snapshots, and deducts the selected option's stock atomically.

The admin portal reads the saved orders, products, customer profiles, and inventory from Supabase. Product deactivation, stock adjustments, order status changes, customer profile edits, and staff-role controls are saved to the database. Preferences in the Settings screen are currently stored in the browser only.

## Authentication and account roles

New public registrations receive the `customer` role. An administrator can promote an existing registered customer to staff from **Admin → Staff**. To assign the first administrator during setup, use the Supabase SQL Editor after creating that account:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'YOUR_ADMIN_EMAIL');
```

Normal signed-in users cannot change their own role. Preserve active administrator accounts when cleaning test data.
