import type { Product, ProductVariant } from '../types';

import { supabase } from './supabase';
import type { CartItem, Order, ProductReview } from '../types';

export interface AppProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  isSample: boolean;
}

export interface AdminOrder extends Order {
  databaseId: string;
  customerId: string;
  customerName: string;
  contactNumber: string;
  subtotal: number;
  shippingFee: number;
  paymentStatus: 'Pending' | 'Paid' | 'Failed' | 'Refunded';
  isSample: boolean;
}

export interface AdminCustomer extends AppProfile {
  totalOrders: number;
  totalSpending: number;
}

function requireSupabase() {
  if (!supabase) throw new Error('Supabase is not configured. Check your .env file.');
  return supabase;
}

function mapVariant(row: any): ProductVariant {
  return {
    id: row.id,
    label: row.label,
    weightGrams: row.weight_grams === null ? null : Number(row.weight_grams),
    price: Number(row.price),
    stock: Number(row.stock || 0),
    isActive: Boolean(row.is_active),
  };
}

function mapProduct(row: any): Product {
  const variants = (row.product_variants || [])
    .filter((variant: any) => variant.is_active)
    .map(mapVariant)
    .sort((a: ProductVariant, b: ProductVariant) => {
      if (a.weightGrams === null && b.weightGrams === null) return a.price - b.price;
      if (a.weightGrams === null) return -1;
      if (b.weightGrams === null) return 1;
      return a.weightGrams - b.weightGrams;
    });
  return {
    id: row.sku || row.id,
    databaseId: row.id,
    name: row.name,
    image: row.image_url || '',
    description: row.description || '',
    category: row.category || 'Regular',
    price: variants.length ? Math.min(...variants.map((variant: ProductVariant) => variant.price)) : Number(row.price || 0),
    stock: variants.length ? variants.reduce((sum: number, variant: ProductVariant) => sum + variant.stock, 0) : Number(row.stock || 0),
    status: row.status === 'inactive' ? 'Inactive' : Number(row.stock || 0) <= Number(row.reorder_level || 0) ? 'Low Stock' : 'Active',
    reorderLevel: Number(row.reorder_level || 0),
    lastUpdated: row.updated_at?.slice(0, 10) || '',
    variants,
    isArchived: Boolean(row.is_archived),
  };
}

function mapOrderItem(item: any): CartItem {
  const variant: ProductVariant = {
    id: item.variant_id || '',
    label: item.variant_label || 'Standard unit',
    weightGrams: item.weight_grams === null ? null : item.weight_grams === undefined ? null : Number(item.weight_grams),
    price: Number(item.unit_price),
    stock: 0,
    isActive: true,
  };
  const product: Product = {
    id: item.product_id || item.product_name,
    databaseId: item.product_id || undefined,
    name: item.product_name,
    image: '',
    description: '',
    category: 'Regular',
    price: Number(item.unit_price),
    stock: 0,
    status: 'Active',
    reorderLevel: 0,
    lastUpdated: '',
    variants: [variant],
    isArchived: false,
  };
  return { product, variant, quantity: Number(item.quantity) };
}

function displayOrderStatus(status: string): Order['status'] {
  const value = status.toLowerCase();
  if (value === 'completed') return 'Completed';
  if (value === 'cancelled') return 'Cancelled';
  if (value === 'processing') return 'Processing';
  return 'Pending';
}

function localDate(value: string) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Manila',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date(value));
  const get = (type: string) => parts.find(part => part.type === type)?.value || '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

function mapProfile(row: any): AppProfile {
  return {
    id: row.id,
    name: row.full_name || '',
    email: row.email || '',
    phone: row.phone || '',
    address: row.address || '',
    role: row.role,
    isActive: row.is_active,
    createdAt: row.created_at,
    isSample: Boolean(row.is_sample),
  };
}

export async function fetchProducts(): Promise<Product[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('products')
    .select('*, product_variants(*)')
    .eq('status', 'active')
    .eq('is_archived', false)
    .order('created_at');
  if (error) throw error;
  return (data ?? []).map(mapProduct);
}

export async function fetchAdminProducts(): Promise<Product[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('products')
    .select('*, product_variants(*)')
    .order('created_at');
  if (error) throw error;
  return (data ?? []).map(mapProduct);
}

export async function fetchCurrentProfile(): Promise<AppProfile | null> {
  const client = requireSupabase();
  const { data: authData, error: authError } = await client.auth.getUser();
  if (authError) throw authError;
  if (!authData.user) return null;
  const { data, error } = await client
    .from('profiles')
    .select('id,full_name,email,phone,address,role,is_active,created_at')
    .eq('id', authData.user.id)
    .single();
  if (error) throw error;
  return mapProfile({ ...data, email: data.email || authData.user.email });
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
    .from('profiles').select('role,is_active,is_sample').eq('id', data.user.id).single();
  if (profileError) throw profileError;
  if (!profile.is_active || profile.is_sample) {
    await client.auth.signOut();
    throw new Error('This account is inactive.');
  }
  const isAdmin = ['admin', 'sales_manager', 'inventory_manager'].includes(profile.role);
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
      data: { full_name: details.fullName.trim(), phone: details.phone.trim() || null },
    },
  });
  if (error) throw error;
  if (!data.user) throw new Error('We could not create your account. Please try again.');
  return { user: data.user, session: data.session };
}

export async function submitOrder(
  cart: CartItem[],
  details: { name: string; contact: string; address: string; paymentMethod: string },
) {
  const client = requireSupabase();
  if (!cart.length) throw new Error('Your cart is empty.');
  const items = cart.map(item => ({
    product_id: item.product.databaseId,
    variant_id: item.variant?.id,
    quantity: item.quantity,
  }));
  if (items.some(item => !item.product_id || !item.variant_id)) {
    throw new Error('A cart option is missing. Remove it and select the package size again.');
  }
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
    .select('id,order_number,status,subtotal,shipping_fee,total,payment_method,delivery_address,cancellation_reason,created_at')
    .eq('customer_id', authData.user.id)
    .eq('is_sample', false)
    .order('created_at', { ascending: false });
  if (error) throw error;
  if (!rows?.length) return [];

  const { data: items, error: itemsError } = await client
    .from('order_items')
    .select('id,order_id,product_id,product_name,variant_id,variant_label,weight_grams,unit_price,quantity')
    .in('order_id', rows.map(row => row.id));
  if (itemsError) throw itemsError;

  return rows.map(row => ({
    id: row.order_number,
    databaseId: row.id,
    cancellationReason: row.cancellation_reason,
    items: (items || []).filter(item => item.order_id === row.id).map(mapOrderItem),
    subtotal: Number(row.subtotal),
    shippingFee: Number(row.shipping_fee),
    total: Number(row.total),
    date: localDate(row.created_at),
    status: displayOrderStatus(row.status),
    paymentMethod: row.payment_method,
    deliveryAddress: row.delivery_address,
  }));
}


export async function fetchMyProductReviews(_orders?: Order[]): Promise<ProductReview[]> {
  const client = requireSupabase();
  const { data: authData, error: authError } = await client.auth.getUser();
  if (authError) throw authError;
  if (!authData.user) return [];
  const { data, error } = await client
    .from('product_reviews')
    .select('id,customer_id,order_id,product_id,rating,review,created_at,updated_at')
    .eq('customer_id', authData.user.id)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []).map((row: any) => ({
    id: row.id, customerId: row.customer_id, orderId: row.order_id,
    productId: row.product_id, rating: row.rating === null ? null : Number(row.rating), review: row.review,
    createdAt: row.created_at, updatedAt: row.updated_at,
  }));
}

export async function fetchProductReviews(productId: string): Promise<ProductReview[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('product_reviews')
    .select('id,customer_id,order_id,product_id,rating,review,created_at,updated_at')
    .eq('product_id', productId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []).map((row: any) => ({
    id: row.id, customerId: row.customer_id, orderId: row.order_id,
    productId: row.product_id, rating: Number(row.rating), review: row.review,
    createdAt: row.created_at, updatedAt: row.updated_at,
  }));
}

export interface AdminProductReview extends ProductReview {
  customerName: string; customerEmail: string; productName: string; orderNumber: string;
}
export async function fetchAdminProductReviews(): Promise<AdminProductReview[]> {
  const client = requireSupabase();
  const { data: reviews, error } = await client.from('product_reviews')
    .select('id,customer_id,order_id,product_id,rating,review,created_at,updated_at')
    .order('created_at', { ascending: false });
  if (error) throw error;
  if (!reviews?.length) return [];
  const customerIds = [...new Set(reviews.map(row => row.customer_id))];
  const productIds = [...new Set(reviews.map(row => row.product_id))];
  const orderIds = [...new Set(reviews.map(row => row.order_id))];
  const [profiles, products, orders] = await Promise.all([
    client.from('profiles').select('id,full_name,email').in('id', customerIds),
    client.from('products').select('id,name').in('id', productIds),
    client.from('orders').select('id,order_number').in('id', orderIds),
  ]);
  if (profiles.error) throw profiles.error;
  if (products.error) throw products.error;
  if (orders.error) throw orders.error;
  return reviews.map(row => {
    const customer = profiles.data?.find(item => item.id === row.customer_id);
    const product = products.data?.find(item => item.id === row.product_id);
    const order = orders.data?.find(item => item.id === row.order_id);
    return { id: row.id, customerId: row.customer_id, orderId: row.order_id, productId: row.product_id,
      rating: row.rating === null ? null : Number(row.rating), review: row.review,
      createdAt: row.created_at, updatedAt: row.updated_at,
      customerName: customer?.full_name || 'Customer', customerEmail: customer?.email || '',
      productName: product?.name || 'Deleted product', orderNumber: order?.order_number || '' };
  });
}

export async function saveProductReview(orderId: string, productId: string, rating: number | null, review: string | null): Promise<void> {
  const client = requireSupabase();
  const { data: authData, error: authError } = await client.auth.getUser();
  if (authError) throw authError;
  if (!authData.user) throw new Error('Please sign in to submit a review.');
  const trimmedReview = review?.trim() || null;
  if (rating !== null && (!Number.isInteger(rating) || rating < 1 || rating > 5)) throw new Error('Please choose a rating from 1 to 5 stars.');
  if (trimmedReview && trimmedReview.length > 2000) throw new Error('Your review must be 2,000 characters or fewer.');
  if (rating === null && !trimmedReview) throw new Error('Please add a rating, write a review, or both.');
  const { error } = await client.from('product_reviews').upsert({
    customer_id: authData.user.id,
    order_id: orderId,
    product_id: productId,
    rating,
    review: trimmedReview,
  }, { onConflict: 'customer_id,order_id,product_id' });
  if (error) throw error;
}

export async function fetchAdminOrders(): Promise<AdminOrder[]> {
  const client = requireSupabase();
  const { data: rows, error } = await client
    .from('orders')
    .select('id,order_number,customer_id,status,subtotal,shipping_fee,total,payment_method,delivery_address,contact_number,cancellation_reason,created_at,is_sample')
    .order('created_at', { ascending: false });
  if (error) throw error;
  if (!rows?.length) return [];

  const customerIds = [...new Set(rows.map(row => row.customer_id))];
  const orderIds = rows.map(row => row.id);
  const [profilesResult, itemsResult, paymentsResult] = await Promise.all([
    client.from('profiles').select('id,full_name,email,phone,is_sample').in('id', customerIds),
    client.from('order_items').select('id,order_id,product_id,product_name,variant_id,variant_label,weight_grams,unit_price,quantity').in('order_id', orderIds),
    client.from('payments').select('order_id,status,method').in('order_id', orderIds),
  ]);
  if (profilesResult.error) throw profilesResult.error;
  if (itemsResult.error) throw itemsResult.error;
  if (paymentsResult.error) throw paymentsResult.error;

  const profiles = profilesResult.data || [];
  const items = itemsResult.data || [];
  const payments = paymentsResult.data || [];
  return rows.map(row => {
    const customer = profiles.find(item => item.id === row.customer_id);
    const payment = payments.find(item => item.order_id === row.id);
    const paymentStatus = ({
      pending: 'Pending',
      paid: 'Paid',
      failed: 'Failed',
      refunded: 'Refunded',
    } as const)[payment?.status as 'pending' | 'paid' | 'failed' | 'refunded'] || 'Pending';
    return {
      databaseId: row.id,
      id: row.order_number,
      customerId: row.customer_id,
      customerName: customer?.full_name || 'Customer',
      contactNumber: row.contact_number || customer?.phone || '',
      items: items.filter(item => item.order_id === row.id).map(mapOrderItem),
      subtotal: Number(row.subtotal),
      shippingFee: Number(row.shipping_fee),
      paymentStatus,
      isSample: Boolean(row.is_sample),
      total: Number(row.total),
      date: localDate(row.created_at),
      status: displayOrderStatus(row.status),
      paymentMethod: payment?.method || row.payment_method,
      deliveryAddress: row.delivery_address,
      cancellationReason: row.cancellation_reason,
    };
  });
}

export async function fetchAdminCustomers(): Promise<AdminCustomer[]> {
  const client = requireSupabase();
  const [profilesResult, ordersResult] = await Promise.all([
    client.from('profiles').select('id,full_name,email,phone,address,role,is_active,created_at,is_sample').eq('role','customer').order('created_at',{ascending:false}),
    client.from('orders').select('customer_id,total,status,is_sample'),
  ]);
  if (profilesResult.error) throw profilesResult.error;
  if (ordersResult.error) throw ordersResult.error;
  return (profilesResult.data || []).map(row => {
    const customerOrders = (ordersResult.data || []).filter(order => order.customer_id === row.id);
    const mapped = mapProfile(row);
    return {
      ...mapped,
      totalOrders: customerOrders.length,
      totalSpending: customerOrders.filter(order => order.status !== 'cancelled').reduce((sum, order) => sum + Number(order.total), 0),
    };
  });
}

export async function fetchAdminStaff(): Promise<AppProfile[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('profiles')
    .select('id,full_name,email,phone,address,role,is_active,created_at')
    .in('role', ['admin','sales_manager','inventory_manager'])
    .order('created_at',{ascending:false});
  if (error) throw error;
  return (data || []).map(mapProfile);
}

export async function saveAdminCustomer(details: { id: string; name: string; phone: string; address: string }) {
  const client = requireSupabase();
  const { error } = await client.from('profiles').update({
    full_name: details.name.trim(),
    phone: details.phone.trim() || null,
    address: details.address.trim() || null,
  }).eq('id', details.id);
  if (error) throw error;
  return fetchAdminCustomers();
}

export async function updateAccountAccess(userId: string, role: string, isActive: boolean) {
  const client = requireSupabase();
  const { error } = await client.rpc('admin_update_account_access', {
    p_user_id: userId,
    p_role: role,
    p_is_active: isActive,
  });
  if (error) throw error;
  return Promise.all([fetchAdminCustomers(), fetchAdminStaff()]);
}

export async function createStaffAccount(details: {
  fullName: string;
  email: string;
  password: string;
  role: 'sales_manager' | 'inventory_manager';
}) {
  const client = requireSupabase();
  const { error } = await client.functions.invoke('create-staff-account', { body: details });
  if (error) {
    const functionError = error as Error & { context?: Response };
    let message = error.message;
    if (functionError.context && typeof functionError.context.clone === 'function') {
      try {
        const responseBody = await functionError.context.clone().json() as { error?: string };
        if (responseBody?.error) message = responseBody.error;
      } catch {
        // Keep the SDK's message when the response does not contain JSON.
      }
    }
    throw new Error(message);
  }
  return fetchAdminStaff();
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
  variants: Array<{ id?: string; label: string; weightGrams: number | null; price: number; stock: number; isActive?: boolean }>;
}) {
  const client = requireSupabase();
  const variants = details.variants.map(variant => ({
    ...(variant.id ? { id: variant.id } : {}),
    label: variant.label,
    weight_grams: variant.weightGrams,
    price: variant.price,
    stock: variant.stock,
    is_active: variant.isActive !== false,
  }));
  const { error } = await client.rpc('save_product_with_variants', {
    p_product_id: details.databaseId || null,
    p_sku: details.sku || `SKU-${Date.now().toString().slice(-8)}`,
    p_name: details.name.trim(),
    p_description: details.description.trim(),
    p_image_url: details.imageUrl?.trim() || null,
    p_category: details.category,
    p_reorder_level: details.reorderLevel,
    p_status: details.status === 'Inactive' ? 'inactive' : 'active',
    p_variants: variants,
  });
  if (error) throw error;
  return fetchAdminProducts();
}

export async function setProductStatus(databaseId: string, status: 'Active' | 'Inactive') {
  const client = requireSupabase();
  const { error } = await client.rpc('set_product_status', {
    p_product_id: databaseId,
    p_status: status === 'Inactive' ? 'inactive' : 'active',
  });
  if (error) throw error;
  return fetchAdminProducts();
}

export async function archiveProduct(databaseId: string) {
  const client = requireSupabase();
  const { error } = await client.from('products').update({ is_archived: true }).eq('id', databaseId);
  if (error) throw error;
  return fetchAdminProducts();
}

export async function restoreProduct(databaseId: string) {
  const client = requireSupabase();
  const { data: product, error: fetchError } = await client
    .from('products')
    .select('stock')
    .eq('id', databaseId)
    .single();
  if (fetchError) throw fetchError;
  if (Number(product.stock) <= 0) {
    throw new Error('This product cannot be restored while its total stock is 0. Restock at least one pack first.');
  }
  const { error } = await client.from('products').update({ is_archived: false, status: 'active' }).eq('id', databaseId);
  if (error) throw error;
  return fetchAdminProducts();
}

export async function adjustProductStock(
  variantId: string,
  quantityChange: number,
  movementType: 'restock' | 'adjustment',
  note: string,
) {
  const client = requireSupabase();
  const { error } = await client.rpc('adjust_product_variant_stock', {
    p_variant_id: variantId,
    p_quantity_change: quantityChange,
    p_movement_type: movementType,
    p_note: note || null,
  });
  if (error) throw error;
  return fetchAdminProducts();
}

export async function cancelCustomerOrder(databaseId: string, reason: string) {
  const client = requireSupabase();
  const { error } = await client.rpc('cancel_customer_order', { p_order_id: databaseId, p_reason: reason });
  if (error) throw error;
}

export async function updateOrderStatus(databaseId: string, status: Order['status']) {
  const client = requireSupabase();
  const { error } = await client.rpc('admin_update_order_status', {
    p_order_id: databaseId,
    p_status: status.toLowerCase(),
  });
  if (error) throw error;
  return fetchAdminOrders();
}

export async function updateOrderPaymentStatus(databaseId: string, status: AdminOrder['paymentStatus']) {
  const client = requireSupabase();
  const { error } = await client
    .from('payments')
    .update({ status: status.toLowerCase() })
    .eq('order_id', databaseId);
  if (error) throw error;
  return fetchAdminOrders();
}


export interface SampleDashboardOrder {
  createdAt: string;
  total: number;
  items: Array<{ productName: string; quantity: number }>;
}

export async function fetchHistoricalSampleOrders(): Promise<SampleDashboardOrder[]> {
  const client = requireSupabase();
  const { error: seedError } = await client.functions.invoke('seed-historical-sample-data', { body: {} });
  if (seedError) {
    const functionError = seedError as Error & { context?: Response };
    let message = seedError.message;
    if (functionError.context && typeof functionError.context.clone === 'function') {
      try {
        const responseBody = await functionError.context.clone().json() as { error?: string };
        if (responseBody?.error) message = responseBody.error;
      } catch { /* Keep the original function error. */ }
    }
    throw new Error(message || 'Historical sample data could not be loaded.');
  }

  const { data, error } = await client
    .from('orders')
    .select('created_at,total,order_items(product_name,quantity)')
    .eq('is_sample', true)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data || []).map((row: any) => ({
    createdAt: row.created_at,
    total: Number(row.total || 0),
    items: (row.order_items || []).map((item: any) => ({
      productName: item.product_name,
      quantity: Number(item.quantity || 0),
    })),
  }));
}
