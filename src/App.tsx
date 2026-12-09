import { useEffect, useState } from 'react';
import type { View, Product, CartItem, Order, AppState } from './types';
import { fetchProducts, submitOrder } from './lib/database';
import { supabase } from './lib/supabase';

// Customer components
import CustomerLayout from './components/customer/CustomerLayout';
import LoginPage from './components/customer/LoginPage';
import HomePage from './components/customer/HomePage';
import CatalogPage from './components/customer/CatalogPage';
import ProductDetailPage from './components/customer/ProductDetailPage';
import CartPage from './components/customer/CartPage';
import CheckoutPage from './components/customer/CheckoutPage';
import OrderConfirmationPage from './components/customer/OrderConfirmationPage';
import CustomerProfilePage from './components/customer/CustomerProfilePage';
import MyOrdersPage from './components/customer/MyOrdersPage';

// Admin components
import AdminLayout from './components/admin/AdminLayout';
import DashboardPage from './components/admin/DashboardPage';
import ProductsPage from './components/admin/ProductsPage';
import AddProductPage from './components/admin/AddProductPage';
import EditProductPage from './components/admin/EditProductPage';
import CustomersPage from './components/admin/CustomersPage';
import TransactionsPage from './components/admin/TransactionsPage';
import InventoryPage from './components/admin/InventoryPage';
import ReportsPage from './components/admin/ReportsPage';
import StaffPage from './components/admin/StaffPage';
import AdminProfilePage from './components/admin/AdminProfilePage';
import SettingsPage from './components/admin/SettingsPage';
import LogoutModal from './components/admin/LogoutModal';

const ADMIN_VIEWS: View[] = [
  'admin-dashboard', 'admin-products', 'admin-add-product', 'admin-edit-product',
  'admin-customers', 'admin-transactions', 'admin-inventory', 'admin-reports',
  'admin-staff', 'admin-profile', 'admin-settings',
];

const initialState: AppState = {
  currentView: 'login',
  selectedProduct: null,
  cart: [],
  isLoggedIn: false,
  isAdmin: false,
  orders: [],
  showLogoutModal: false,
  editingProduct: null,
  adminSection: '',
};

export default function App() {
  const [state, setState] = useState<AppState>(initialState);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    fetchProducts().then(setProducts).catch(error => console.error('Unable to load products:', error));
    if (!supabase) return;
    supabase.auth.getSession().then(async ({ data }) => {
      const user = data.session?.user;
      if (!user) return;
      const { data: profile } = await supabase.from('profiles').select('role,is_active').eq('id', user.id).single();
      if (profile?.is_active) {
        const isAdmin = ['admin', 'manager', 'staff'].includes(profile.role);
        setState(s => ({ ...s, isLoggedIn: true, isAdmin, currentView: isAdmin ? 'admin-dashboard' : 'home' }));
      }
    });
  }, []);

  function navigate(view: View) {
    setState(s => ({ ...s, currentView: view, showLogoutModal: false }));
  }

  function handleLogin(isAdmin: boolean) {
    setState(s => ({ ...s, isLoggedIn: true, isAdmin }));
  }

  async function handleLogout() {
    await supabase?.auth.signOut();
    setState({ ...initialState });
    setLastOrder(null);
  }

  function addToCart(product: Product, qty = 1) {
    setState(s => {
      const existing = s.cart.find(item => item.product.id === product.id);
      if (existing) {
        return {
          ...s,
          cart: s.cart.map(item =>
            item.product.id === product.id
              ? { ...item, quantity: item.quantity + qty }
              : item
          ),
        };
      }
      return { ...s, cart: [...s.cart, { product, quantity: qty }] };
    });
  }

  function updateCartQty(productId: string, qty: number) {
    setState(s => ({
      ...s,
      cart: s.cart.map(item =>
        item.product.id === productId ? { ...item, quantity: qty } : item
      ),
    }));
  }

  function removeFromCart(productId: string) {
    setState(s => ({ ...s, cart: s.cart.filter(item => item.product.id !== productId) }));
  }

  async function placeOrder(details: { name: string; contact: string; address: string; paymentMethod: string }) {
    const result = await submitOrder(
      state.cart.map(item => item.product),
      state.cart.map(item => item.quantity),
      details,
    );
    const total = state.cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const shipping = total >= 500 ? 0 : 60;
    const order: Order = {
      id: result.order_number,
      items: [...state.cart],
      total: Number(result.total),
      date: new Date().toISOString().slice(0, 10),
      status: 'Processing',
      paymentMethod: details.paymentMethod,
      deliveryAddress: details.address,
    };
    setLastOrder(order);
    setState(s => ({ ...s, orders: [order, ...s.orders], cart: [] }));
    fetchProducts().then(setProducts).catch(console.error);
  }

  function selectProduct(product: Product) {
    setState(s => ({ ...s, selectedProduct: product }));
  }

  function setEditingProduct(product: Product) {
    setState(s => ({ ...s, editingProduct: product }));
  }

  const { currentView, cart, isAdmin, selectedProduct, editingProduct, showLogoutModal, orders } = state;

  // Require a valid Supabase session before showing staff pages.
  if ((ADMIN_VIEWS.includes(currentView) || isAdmin) && !state.isLoggedIn) {
    return <LoginPage onNavigate={navigate} onLogin={handleLogin} />;
  }

  // Route to admin
  if (ADMIN_VIEWS.includes(currentView) || isAdmin) {
    const adminContent = (() => {
      switch (currentView) {
        case 'admin-dashboard': return <DashboardPage />;
        case 'admin-products': return <ProductsPage products={products} onNavigate={navigate} onEditProduct={setEditingProduct} />;
        case 'admin-add-product': return <AddProductPage onNavigate={navigate} />;
        case 'admin-edit-product': return <EditProductPage product={editingProduct} onNavigate={navigate} />;
        case 'admin-customers': return <CustomersPage />;
        case 'admin-transactions': return <TransactionsPage />;
        case 'admin-inventory': return <InventoryPage />;
        case 'admin-reports': return <ReportsPage />;
        case 'admin-staff': return <StaffPage />;
        case 'admin-profile': return <AdminProfilePage />;
        case 'admin-settings': return <SettingsPage />;
        default: return <DashboardPage />;
      }
    })();

    return (
      <>
        <AdminLayout
          currentView={currentView}
          onNavigate={navigate}
          onShowLogout={() => setState(s => ({ ...s, showLogoutModal: true }))}
        >
          {adminContent}
        </AdminLayout>
        {showLogoutModal && (
          <LogoutModal
            onConfirm={handleLogout}
            onCancel={() => setState(s => ({ ...s, showLogoutModal: false }))}
          />
        )}
      </>
    );
  }

  // Login page (no layout)
  if (currentView === 'login') {
    return <LoginPage onNavigate={navigate} onLogin={handleLogin} />;
  }

  // Customer pages
  const customerContent = (() => {
    switch (currentView) {
      case 'home':
        return (
          <HomePage
            products={products}
            onNavigate={navigate}
            onSelectProduct={selectProduct}
            onAddToCart={addToCart}
          />
        );
      case 'catalog':
        return (
          <CatalogPage
            onNavigate={navigate}
            onSelectProduct={selectProduct}
            onAddToCart={addToCart}
          />
        );
      case 'product-detail':
        return (
          <ProductDetailPage
            product={selectedProduct}
            onNavigate={navigate}
            onAddToCart={addToCart}
          />
        );
      case 'cart':
        return (
          <CartPage
            cart={cart}
            onNavigate={navigate}
            onUpdateQty={updateCartQty}
            onRemove={removeFromCart}
          />
        );
      case 'checkout':
        return (
          <CheckoutPage
            cart={cart}
            onNavigate={navigate}
            onPlaceOrder={placeOrder}
          />
        );
      case 'order-confirmation':
        return <OrderConfirmationPage lastOrder={lastOrder} onNavigate={navigate} />;
      case 'customer-profile':
        return <CustomerProfilePage onNavigate={navigate} />;
      case 'my-orders':
        return <MyOrdersPage onNavigate={navigate} orders={orders} />;
      default:
        return <HomePage products={products} onNavigate={navigate} onSelectProduct={selectProduct} onAddToCart={addToCart} />;
    }
  })();

  return (
    <CustomerLayout
      currentView={currentView}
      onNavigate={navigate}
      onLogout={handleLogout}
      cartItems={cart}
    >
      {customerContent}
    </CustomerLayout>
  );
}
