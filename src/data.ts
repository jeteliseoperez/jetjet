import type { Product, Customer, Transaction, Staff, Order } from './types';

// Demo records have been removed. Customer, order, inventory and reporting
// data must be loaded from Supabase through src/lib/database.ts.
export const PRODUCTS: Product[] = [];
export const CUSTOMERS: Customer[] = [];
export const TRANSACTIONS: Transaction[] = [];
export const STAFF: Staff[] = [];
export const SAMPLE_ORDERS: Order[] = [];
export const SALES_DATA: { month: string; sales: number }[] = [];
export const DAILY_SALES: { day: string; sales: number }[] = [];
export const TOP_PRODUCTS_DATA: { name: string; value: number }[] = [];
export const INVENTORY_STATUS_DATA: { name: string; value: number; fill: string }[] = [];
export const PIE_COLORS: string[] = [];
