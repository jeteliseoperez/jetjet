# Dried Fruit Snacks Prototype — Beverages Organization

This repository contains the Drymunch Beverages frontend. The existing Figma UI is preserved; Supabase is used for authentication, products, orders, payments, and inventory.

## Supabase project

- Project ref: `sobahedyoetzjhttenuu`
- Project URL: `https://sobahedyoetzjhttenuu.supabase.co`
- PostgreSQL schema: `public`

The schema migration is in `supabase/migrations/20261209000000_beverages_backend.sql`. It creates profiles, products, orders, order items, payments, inventory movements, and staff profiles; enables RLS; adds an atomic checkout function; and seeds the eight existing beverage products.

## Local setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local`.
3. Set `VITE_SUPABASE_URL` to the project URL and `VITE_SUPABASE_PUBLISHABLE_KEY` to the project's publishable key from Supabase Dashboard → Project Settings → API Keys.
4. Run `npm run dev`.

Never put a Supabase service-role or secret key in frontend environment variables.

## Authentication and first administrator

Create a user through Supabase Authentication (or your future registration flow). New users receive a `customer` profile automatically. To make the first administrator, run this in the Supabase SQL Editor after creating that account, replacing the email:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'YOUR_ADMIN_EMAIL');
```

The role column is not editable by normal signed-in users. Only a trusted project administrator should assign staff roles.

## Important scope

Customer login, product loading, and order submission are connected. Checkout recalculates prices and stock on the database and records order items, payment status, and inventory movements in one transaction. Other admin reporting, customer/staff management, profile forms, and product create/edit screens still need their own database wiring before they should be treated as production-ready.
