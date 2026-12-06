import { useState } from 'react';
import type { View, Product, CartItem, Order, AppState } from './types';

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

  function navigate(view: View) {
    setState(s => ({ ...s, currentView: view, showLogoutModal: false }));
  }

  function handleLogin(isAdmin: boolean) {
    setState(s => ({ ...s, isLoggedIn: true, isAdmin }));
  }

  function handleLogout() {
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

  function placeOrder(details: { name: string; contact: string; address: string; paymentMethod: string }) {
    const total = state.cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const shipping = total >= 500 ? 0 : 60;
    const order: Order = {
      id: `ORD-B${String(Math.floor(1000 + Math.random() * 9000)).padStart(4, '0')}`,
      items: [...state.cart],
      total: total + shipping,
      date: '2026-09-28',
      status: 'Processing',
      paymentMethod: details.paymentMethod,
      deliveryAddress: details.address,
    };
    setLastOrder(order);
    setState(s => ({ ...s, orders: [order, ...s.orders], cart: [] }));
  }

  function selectProduct(product: Product) {
    setState(s => ({ ...s, selectedProduct: product }));
  }

  function setEditingProduct(product: Product) {
    setState(s => ({ ...s, editingProduct: product }));
  }

  const { currentView, cart, isAdmin, selectedProduct, editingProduct, showLogoutModal, orders } = state;

  // Route to admin
  if (ADMIN_VIEWS.includes(currentView) || isAdmin) {
    const adminContent = (() => {
      switch (currentView) {
        case 'admin-dashboard': return <DashboardPage />;
        case 'admin-products': return <ProductsPage onNavigate={navigate} onEditProduct={setEditingProduct} />;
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
        return <HomePage onNavigate={navigate} onSelectProduct={selectProduct} onAddToCart={addToCart} />;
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
