export type View =
  | 'login' | 'home' | 'catalog' | 'product-detail' | 'cart'
  | 'checkout' | 'order-confirmation' | 'customer-profile' | 'my-orders'
  | 'admin-dashboard' | 'admin-products' | 'admin-add-product' | 'admin-edit-product'
  | 'admin-customers' | 'admin-transactions' | 'admin-inventory'
  | 'admin-reports' | 'admin-reviews' | 'admin-staff' | 'admin-profile' | 'admin-settings';

export interface ProductVariant {
  id: string;
  label: string;
  weightGrams: number | null;
  price: number;
  stock: number;
  isActive: boolean;
}

export interface Product {
  id: string;
  databaseId?: string;
  name: string;
  image: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  status: 'Active' | 'Inactive' | 'Low Stock';
  reorderLevel: number;
  lastUpdated: string;
  variants: ProductVariant[];
  isArchived: boolean;
}

export interface Customer {
  id: string;
  name: string;
  contact: string;
  email: string;
  totalOrders: number;
  totalSpending: number;
  status: 'Active' | 'Inactive';
  joinDate: string;
  address: string;
}

export interface Transaction {
  id: string;
  customerId: string;
  customerName: string;
  productId: string;
  productName: string;
  quantity: number;
  totalAmount: number;
  paymentMethod: 'GCash' | 'Cash on Delivery';
  date: string;
  status: 'Completed' | 'Pending' | 'Cancelled' | 'Processing';
}

export interface CartItem {
  product: Product;
  variant: ProductVariant;
  quantity: number;
}

export interface Order {
  id: string;
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  date: string;
  status: 'Completed' | 'Processing' | 'Pending' | 'Cancelled';
  paymentMethod: string;
  deliveryAddress: string;
  databaseId?: string;
  cancellationReason?: string | null;
}

export interface Staff {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Staff' | 'Manager' | 'Super Admin';
  status: 'Active' | 'Inactive';
  lastLogin: string;
}

export interface AppState {
  currentView: View;
  selectedProduct: Product | null;
  cart: CartItem[];
  isLoggedIn: boolean;
  isAdmin: boolean;
  orders: Order[];
  showLogoutModal: boolean;
  editingProduct: Product | null;
  adminSection: string;
}

export interface ProductReview {
  id: string;
  customerId: string;
  orderId: string;
  productId: string;
  rating: number | null;
  review: string | null;
  createdAt: string;
  updatedAt: string;
}
