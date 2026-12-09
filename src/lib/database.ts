import { supabase } from './supabase';
import type { Product } from '../types';

export async function fetchProducts(): Promise<Product[]> {
  if (!supabase) throw new Error('Supabase is not configured. Add the VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY environment variables.');
  const { data, error } = await supabase.from('products').select('*').order('created_at');
  if (error) throw error;
  return (data ?? []).map((row: any) => ({
    id: row.sku || row.id,
    databaseId: row.id,
    name: row.name,
    image: row.image_url || '',
    description: row.description || '',
    category: row.category,
    price: Number(row.price),
    stock: row.stock,
    status: row.status === 'inactive' ? 'Inactive' : row.stock <= row.reorder_level ? 'Low Stock' : 'Active',
    reorderLevel: row.reorder_level,
    lastUpdated: row.updated_at?.slice(0, 10) || '',
  }));
}

export async function signIn(email: string, password: string) {
  if (!supabase) throw new Error('Supabase is not configured. Add the environment variables first.');
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  const { data: profile, error: profileError } = await supabase
    .from('profiles').select('role,is_active').eq('id', data.user.id).single();
  if (profileError) throw profileError;
  if (!profile.is_active) {
    await supabase.auth.signOut();
    throw new Error('This account is inactive. Please contact the administrator.');
  }
  const isAdmin = ['admin', 'manager', 'staff'].includes(profile.role);
  return { user: data.user, isAdmin };
}

export async function signUpCustomer(details: {
  fullName: string;
  phone: string;
  email: string;
  password: string;
}) {
  if (!supabase) throw new Error('Supabase is not configured. Add the environment variables first.');
  const { data, error } = await supabase.auth.signUp({
    email: details.email.trim(),
    password: details.password,
    options: {
      data: {
        full_name: details.fullName.trim(),
        phone: details.phone.trim() || null,
      },
    },
  });
  if (error) throw error;
  if (!data.user) throw new Error('We could not create your account. Please try again.');
  return { user: data.user, session: data.session };
}

export async function submitOrder(
  cart: Product[],
  quantities: number[],
  details: { name: string; contact: string; address: string; paymentMethod: string },
) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const items = cart.map((product, index) => ({
    product_id: (product as Product & { databaseId?: string }).databaseId,
    quantity: quantities[index],
  }));
  if (items.some(item => !item.product_id)) throw new Error('A cart item is missing its database product ID. Refresh the catalog and try again.');
  const { data, error } = await supabase.rpc('place_customer_order', {
    p_items: items,
    p_payment_method: details.paymentMethod,
    p_delivery_address: details.address,
    p_contact_number: details.contact,
    p_notes: null,
  });
  if (error) throw error;
  return Array.isArray(data) ? data[0] : data;
}
