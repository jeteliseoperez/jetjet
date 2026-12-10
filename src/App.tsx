import { useEffect, useState } from 'react';
import type { View, Product, CartItem, Order, AppState } from './types';
import {
  fetchProducts, submitOrder, fetchCurrentProfile, fetchMyOrders, fetchAdminOrders,
  saveProduct, deactivateProduct, adjustProductStock, updateOrderStatus,
  saveCurrentProfile,
  type AppProfile, type AdminOrder,
} from './lib/database';
import { supabase } from './lib/supabase';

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
  const [profile, setProfile] = useState<AppProfile | null>(null);
  const [customerOrders, setCustomerOrders] = useState<Order[]>([]);
  const [adminOrders, setAdminOrders] = useState<AdminOrder[]>([]);

  async function refreshCustomerData() {
    const [loadedProducts, loadedOrders, loadedProfile] = await Promise.all([
      fetchProducts(), fetchMyOrders(), fetchCurrentProfile(),
    ]);
    setProducts(loadedProducts);
    setCustomerOrders(loadedOrders);
    setProfile(loadedProfile);
  }

  async function refreshAdminData() {
    const [loadedProducts, loadedOrders, loadedProfile] = await Promise.all([
      fetchProducts(), fetchAdminOrders(), fetchCurrentProfile(),
    ]);
    setProducts(loadedProducts);
    setAdminOrders(loadedOrders);
    setProfile(loadedProfile);
  }

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      try {
        if (!supabase) return;
        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;
        if (!data.session) {
          const loadedProducts = await fetchProducts().catch(() => []);
          if (active) setProducts(loadedProducts);
          return;
        }
        const loadedProfile = await fetchCurrentProfile();
        if (!loadedProfile || !loadedProfile.isActive) {
          await supabase.auth.signOut();
          return;
        }
        const isAdmin = ['admin', 'manager', 'staff'].includes(loadedProfile.role);
        const [loadedProducts, loadedOrders] = await Promise.all([
          fetchProducts(),
          isAdmin ? fetchAdminOrders() : fetchMyOrders(),
        ]);
        if (!active) return;
        setProfile(loadedProfile);
        setProducts(loadedProducts);
        if (isAdmin) setAdminOrders(loadedOrders as AdminOrder[]);
        else setCustomerOrders(loadedOrders as Order[]);
        setState(s => ({
          ...s,
          isLoggedIn: true,
          isAdmin,
          currentView: isAdmin ? 'admin-dashboard' : 'home',
        }));
      } catch (error) {
        console.error('Unable to restore the session:', error);
      }
    }
    restoreSession();
    return () => { active = false; };
  }, []);

  function navigate(view: View) {
    setState(s => ({ ...s, currentView: view, showLogoutModal: false }));
    if (state.isAdmin && (view === 'admin-dashboard' || view === 'admin-transactions')) {
      refreshAdminData().catch(error => console.error('Unable to refresh admin data:', error));
    }
    if (!state.isAdmin && view === 'my-orders') {
      Promise.all([fetchMyOrders(), fetchProducts()])
        .then(([loadedOrders, loadedProducts]) => {
          setCustomerOrders(loadedOrders);
          setProducts(loadedProducts);
        })
        .catch(error => console.error('Unable to refresh customer orders:', error));
    }
  }

  async function handleLogin(isAdmin: boolean) {
    setState(s => ({ ...s, isLoggedIn: true, isAdmin }));
    try {
      if (isAdmin) await refreshAdminData();
      else await refreshCustomerData();
    } catch (error) {
      console.error('Unable to load account data:', error);
      window.alert(error instanceof Error ? error.message : 'Unable to load account data.');
    }
  }

  async function handleLogout() {
    await supabase?.auth.signOut();
    setState({ ...initialState });
    setLastOrder(null);
    setProfile(null);
    setCustomerOrders([]);
    setAdminOrders([]);
    setProducts(await fetchProducts().catch(() => []));
  }

  function addToCart(product: Product, qty = 1) {
    if (product.stock <= 0) {
      window.alert('This product is out of stock.');
      return;
    }
    const alreadyInCart = state.cart.find(item => item.product.id === product.id)?.quantity || 0;
    if (alreadyInCart + qty > product.stock) {
      window.alert(`Only ${product.stock} unit(s) of ${product.name} are available.`);
      return;
    }
    setState(s => {
      const existing = s.cart.find(item => item.product.id === product.id);
      if (existing) {
        return {
          ...s,
          cart: s.cart.map(item =>
            item.product.id === product.id ? { ...item, quantity: item.quantity + qty } : item
          ),
        };
      }
      return { ...s, cart: [...s.cart, { product, quantity: qty }] };
    });
  }

  function updateCartQty(productId: string, qty: number) {
    const item = state.cart.find(cartItem => cartItem.product.id === productId);
    if (!item) return;
    if (qty > item.product.stock) {
      window.alert(`Only ${item.product.stock} unit(s) are available.`);
    }
    const safeQty = Math.max(1, Math.min(qty, item.product.stock));
    setState(s => ({
      ...s,
      cart: s.cart.map(cartItem =>
        cartItem.product.id === productId ? { ...cartItem, quantity: safeQty } : cartItem
      ),
    }));
  }

  function removeFromCart(productId: string) {
    setState(s => ({ ...s, cart: s.cart.filter(item => item.product.id !== productId) }));
  }

  async function placeOrder(details: { name: string; contact: string; address: string; paymentMethod: string }) {
    if (!state.cart.length) throw new Error('Your cart is empty.');
    const result = await submitOrder(
      state.cart.map(item => item.product),
      state.cart.map(item => item.quantity),
      details,
    );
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
    setState(s => ({ ...s, cart: [] }));
    const [loadedProducts, loadedOrders] = await Promise.all([fetchProducts(), fetchMyOrders()]);
    setProducts(loadedProducts);
    setCustomerOrders(loadedOrders);
  }

  function selectProduct(product: Product) {
    setState(s => ({ ...s, selectedProduct: product }));
  }

  function setEditingProduct(product: Product) {
    setState(s => ({ ...s, editingProduct: product }));
  }

  async function handleSaveProduct(details: Parameters<typeof saveProduct>[0]) {
    const updatedProducts = await saveProduct(details);
    setProducts(updatedProducts);
    setState(s => ({ ...s, currentView: 'admin-products', editingProduct: null }));
  }

  async function handleDeactivateProduct(product: Product) {
    if (!product.databaseId || !window.confirm(`Deactivate ${product.name}? It will no longer appear in the customer catalog.`)) return;
    const updatedProducts = await deactivateProduct(product.databaseId);
    setProducts(updatedProducts);
  }

  async function handleStockChange(productId: string, quantityChange: number, movementType: 'restock' | 'adjustment', note: string) {
    const updatedProducts = await adjustProductStock(productId, quantityChange, movementType, note);
    setProducts(updatedProducts);
  }

  async function handleUpdateOrderStatus(orderId: string, status: Order['status']) {
    const updatedOrders = await updateOrderStatus(orderId, status);
    setAdminOrders(updatedOrders);
  }

  async function handleSaveProfile(details: { name: string; phone: string; address: string }) {
    const updatedProfile = await saveCurrentProfile(details);
    setProfile(updatedProfile);
  }

  const { currentView, cart, isAdmin, selectedProduct, editingProduct, showLogoutModal } = state;

  if ((ADMIN_VIEWS.includes(currentView) || isAdmin) && !state.isLoggedIn) {
    return <LoginPage onNavigate={navigate} onLogin={handleLogin} />;
  }

  if (ADMIN_VIEWS.includes(currentView) || isAdmin) {
    const adminContent = (() => {
      switch (currentView) {
        case 'admin-dashboard':
          return <DashboardPage products={products} orders={adminOrders} onNavigate={navigate} />;
        case 'admin-products':
          return <ProductsPage products={products} onNavigate={navigate} onEditProduct={setEditingProduct} onDeleteProduct={handleDeactivateProduct} />;
        case 'admin-add-product':
          return <AddProductPage onNavigate={navigate} onSave={handleSaveProduct} />;
        case 'admin-edit-product':
          return <EditProductPage product={editingProduct} onNavigate={navigate} onSave={handleSaveProduct} />;
        case 'admin-customers': return <CustomersPage />;
        case 'admin-transactions':
          return <TransactionsPage orders={adminOrders} onUpdateOrderStatus={handleUpdateOrderStatus} />;
        case 'admin-inventory':
          return <InventoryPage products={products} onAdjustStock={handleStockChange} />;
        case 'admin-reports': return <ReportsPage />;
        case 'admin-staff': return <StaffPage />;
        case 'admin-profile': return <AdminProfilePage />;
        case 'admin-settings': return <SettingsPage />;
        default: return <DashboardPage products={products} orders={adminOrders} onNavigate={navigate} />;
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

  if (currentView === 'login') {
    return <LoginPage onNavigate={navigate} onLogin={handleLogin} />;
  }

  const customerContent = (() => {
    switch (currentView) {
      case 'home':
        return <HomePage products={products} onNavigate={navigate} onSelectProduct={selectProduct} onAddToCart={addToCart} />;
      case 'catalog':
        return <CatalogPage products={products} onNavigate={navigate} onSelectProduct={selectProduct} onAddToCart={addToCart} />;
      case 'product-detail':
        return <ProductDetailPage product={selectedProduct} onNavigate={navigate} onAddToCart={addToCart} />;
      case 'cart':
        return <CartPage cart={cart} onNavigate={navigate} onUpdateQty={updateCartQty} onRemove={removeFromCart} />;
      case 'checkout':
        return <CheckoutPage
          cart={cart}
          onNavigate={navigate}
          onPlaceOrder={placeOrder}
          initialDetails={profile ? { name: profile.name, contact: profile.phone, address: profile.address } : undefined}
        />;
      case 'order-confirmation': return <OrderConfirmationPage lastOrder={lastOrder} onNavigate={navigate} />;
      case 'customer-profile':
        return <CustomerProfilePage profile={profile} orders={customerOrders} onNavigate={navigate} onSave={handleSaveProfile} />;
      case 'my-orders': return <MyOrdersPage onNavigate={navigate} orders={customerOrders} />;
      default: return <HomePage products={products} onNavigate={navigate} onSelectProduct={selectProduct} onAddToCart={addToCart} />;
    }
  })();

  return (
    <CustomerLayout
      currentView={currentView}
      onNavigate={navigate}
      onLogout={handleLogout}
      cartItems={cart}
      profileName={profile?.name || ''}
    >
      {customerContent}
    </CustomerLayout>
  );
}
