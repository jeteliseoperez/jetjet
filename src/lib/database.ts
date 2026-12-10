import { supabase } from './supabase';
import type { Product, CartItem, Order } from '../types';

export interface AppProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

export interface AdminOrder extends Order {
  databaseId: string;
  customerId: string;
  customerName: string;
  contactNumber: string;
  subtotal: number;
  shippingFee: number;
}

function requireSupabase() {
  if (!supabase) throw new Error('Supabase is not configured. Check your .env file.');
  return supabase;
}

function mapProduct(row: any): Product {
  return {
    id: row.sku || row.id,
    databaseId: row.id,
    name: row.name,
    image: row.image_url || '',
    description: row.description || '',
    category: row.category || 'Regular',
    price: Number(row.price),
    stock: Number(row.stock || 0),
    status: row.status === 'inactive' ? 'Inactive' : row.stock <= row.reorder_level ? 'Low Stock' : 'Active',
    reorderLevel: Number(row.reorder_level || 0),
    lastUpdated: row.updated_at?.slice(0, 10) || '',
  };
}

function mapOrderItem(item: any): CartItem {
  const product: Product = {
    id: item.product_id || item.id,
    databaseId: item.product_id || undefined,
    name: item.product_name,
    image: item.image_url || '',
    description: '',
    category: item.category || 'Regular',
    price: Number(item.unit_price),
    stock: 0,
    status: 'Active',
    reorderLevel: 0,
    lastUpdated: '',
  };
  return { product, quantity: Number(item.quantity) };
}

function displayOrderStatus(status: string): Order['status'] {
  const value = status.toLowerCase();
  if (value === 'completed') return 'Completed';
  if (value === 'cancelled') return 'Cancelled';
  if (value === 'processing') return 'Processing';
  return 'Pending';
}

export async function fetchProducts(): Promise<Product[]> {
  const client = requireSupabase();
  const { data, error } = await client.from('products').select('*').order('created_at');
  if (error) throw error;
  return (data ?? []).map(mapProduct);
}

export async function fetchCurrentProfile(): Promise<AppProfile | null> {
  const client = requireSupabase();
  const { data: authData, error: authError } = await client.auth.getUser();
  if (authError) throw authError;
  const user = authData.user;
  if (!user) return null;

  const { data, error } = await client
    .from('profiles')
    .select('id,full_name,phone,address,role,is_active,created_at')
    .eq('id', user.id)
    .single();
  if (error) throw error;

  return {
    id: data.id,
    name: data.full_name || '',
    email: user.email || '',
    phone: data.phone || '',
    address: data.address || '',
    role: data.role,
    isActive: data.is_active,
    createdAt: data.created_at,
  };
}

export async function saveCurrentProfile(details: { name: string; phone: string; address: string }) {
  const client = requireSupabase();
  const { data: authData, error: authError } = await client.auth.getUser();
  if (authError) throw authError;
  if (!authData.user) throw new Error('Please sign in again.');
  const { error } = await client.from('profiles').update({
    full_name: details.name.trim(),
    phone: details.phone.trim() || null,
    address: details.address.trim() || null,
  }).eq('id', authData.user.id);
  if (error) throw error;
  return fetchCurrentProfile();
}

export async function updateCurrentPassword(password: string) {
  const client = requireSupabase();
  const { error } = await client.auth.updateUser({ password });
  if (error) throw error;
}

export async function signIn(email: string, password: string) {
  const client = requireSupabase();
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw error;
  const { data: profile, error: profileError } = await client
    .from('profiles').select('role,is_active').eq('id', data.user.id).single();
  if (profileError) throw profileError;
  if (!profile.is_active) {
    await client.auth.signOut();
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
  const client = requireSupabase();
  const { data, error } = await client.auth.signUp({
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
  const client = requireSupabase();
  if (!cart.length) throw new Error('Your cart is empty.');
  const items = cart.map((product, index) => ({
    product_id: product.databaseId,
    quantity: quantities[index],
  }));
  if (items.some(item => !item.product_id)) throw new Error('A cart item is missing its database product ID. Refresh the catalog and try again.');
  const { data, error } = await client.rpc('place_customer_order', {
    p_items: items,
    p_payment_method: details.paymentMethod,
    p_delivery_address: details.address,
    p_contact_number: details.contact,
    p_notes: null,
  });
  if (error) throw error;
  return Array.isArray(data) ? data[0] : data;
}

export async function fetchMyOrders(): Promise<Order[]> {
  const client = requireSupabase();
  const { data: authData, error: authError } = await client.auth.getUser();
  if (authError) throw authError;
  if (!authData.user) return [];

  const { data: rows, error } = await client
    .from('orders')
    .select('id,order_number,status,total,payment_method,delivery_address,created_at')
    .eq('customer_id', authData.user.id)
    .order('created_at', { ascending: false });
  if (error) throw error;
  if (!rows?.length) return [];

  const { data: items, error: itemsError } = await client
    .from('order_items')
    .select('id,order_id,product_id,product_name,unit_price,quantity')
    .in('order_id', rows.map(row => row.id));
  if (itemsError) throw itemsError;

  return rows.map(row => ({
    id: row.order_number,
    items: (items || []).filter(item => item.order_id === row.id).map(mapOrderItem),
    total: Number(row.total),
    date: row.created_at.slice(0, 10),
    status: displayOrderStatus(row.status),
    paymentMethod: row.payment_method,
    deliveryAddress: row.delivery_address,
  }));
}

export async function fetchAdminOrders(): Promise<AdminOrder[]> {
  const client = requireSupabase();
  const { data: rows, error } = await client
    .from('orders')
    .select('id,order_number,customer_id,status,subtotal,shipping_fee,total,payment_method,delivery_address,contact_number,created_at')
    .order('created_at', { ascending: false });
  if (error) throw error;
  if (!rows?.length) return [];

  const customerIds = [...new Set(rows.map(row => row.customer_id))];
  const orderIds = rows.map(row => row.id);
  const [profilesResult, itemsResult] = await Promise.all([
    client.from('profiles').select('id,full_name,phone').in('id', customerIds),
    client.from('order_items').select('id,order_id,product_id,product_name,unit_price,quantity').in('order_id', orderIds),
  ]);
  if (profilesResult.error) throw profilesResult.error;
  if (itemsResult.error) throw itemsResult.error;

  const profiles = profilesResult.data || [];
  const items = itemsResult.data || [];
  return rows.map(row => {
    const profile = profiles.find(item => item.id === row.customer_id);
    return {
      databaseId: row.id,
      id: row.order_number,
      customerId: row.customer_id,
      customerName: profile?.full_name || 'Customer',
      contactNumber: row.contact_number || profile?.phone || '',
      items: items.filter(item => item.order_id === row.id).map(mapOrderItem),
      subtotal: Number(row.subtotal),
      shippingFee: Number(row.shipping_fee),
      total: Number(row.total),
      date: row.created_at.slice(0, 10),
      status: displayOrderStatus(row.status),
      paymentMethod: row.payment_method,
      deliveryAddress: row.delivery_address,
    };
  });
}

export async function saveProduct(details: {
  databaseId?: string;
  sku?: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  reorderLevel: number;
  description: string;
  imageUrl?: string;
  status: 'Active' | 'Inactive' | 'Low Stock';
}) {
  const client = requireSupabase();
  const payload = {
    name: details.name.trim(),
    category: details.category,
    price: details.price,
    stock: details.stock,
    reorder_level: details.reorderLevel,
    description: details.description.trim(),
    image_url: details.imageUrl?.trim() || null,
    status: details.status === 'Inactive' ? 'inactive' : 'active',
  };
  const query = details.databaseId
    ? client.from('products').update(payload).eq('id', details.databaseId)
    : client.from('products').insert({
        ...payload,
        sku: details.sku || `PRD-B${Date.now().toString().slice(-6)}`,
      });
  const { error } = await query;
  if (error) throw error;
  return fetchProducts();
}

export async function deactivateProduct(databaseId: string) {
  const client = requireSupabase();
  const { error } = await client.from('products').update({ status: 'inactive' }).eq('id', databaseId);
  if (error) throw error;
  return fetchProducts();
}

export async function adjustProductStock(
  databaseId: string,
  quantityChange: number,
  movementType: 'restock' | 'adjustment',
  note: string,
) {
  const client = requireSupabase();
  const { error } = await client.rpc('adjust_product_stock', {
    p_product_id: databaseId,
    p_quantity_change: quantityChange,
    p_movement_type: movementType,
    p_note: note || null,
  });
  if (error) throw error;
  return fetchProducts();
}

export async function updateOrderStatus(databaseId: string, status: Order['status']) {
  const client = requireSupabase();
  const dbStatus = status.toLowerCase();
  const { error } = await client.from('orders').update({ status: dbStatus }).eq('id', databaseId);
  if (error) throw error;
  return fetchAdminOrders();
}
