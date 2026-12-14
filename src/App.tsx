import { useEffect, useState } from 'react';
import type { View, Product, ProductVariant, CartItem, Order, AppState, ProductReview } from './types';
import {
  fetchProducts, fetchAdminProducts, submitOrder, fetchCurrentProfile, fetchMyOrders, fetchMyProductReviews, saveProductReview, fetchAdminOrders, cancelCustomerOrder,
  fetchAdminCustomers, fetchAdminStaff, fetchAdminProductReviews, createStaffAccount, saveProduct, archiveProduct, restoreProduct, setProductStatus,
  adjustProductStock, updateOrderStatus, updateOrderPaymentStatus, saveCurrentProfile, updateCurrentPassword,
  saveAdminCustomer, updateAccountAccess,
  type AppProfile, type AdminOrder, type AdminCustomer, type AdminProductReview,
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
import ReviewsPage from './components/admin/ReviewsPage';
import AdminProfilePage from './components/admin/AdminProfilePage';
import LogoutModal from './components/admin/LogoutModal';

const ADMIN_VIEWS: View[] = [
  'admin-dashboard', 'admin-products', 'admin-add-product', 'admin-edit-product',
  'admin-customers', 'admin-transactions', 'admin-inventory', 'admin-reports', 'admin-reviews',
  'admin-staff', 'admin-profile',
];

const initialState: AppState = {
  currentView: 'home', selectedProduct: null, cart: [], isLoggedIn: false, isAdmin: false,
  orders: [], showLogoutModal: false, editingProduct: null, adminSection: '',
};

export default function App() {
  const [state, setState] = useState<AppState>(initialState);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [profile, setProfile] = useState<AppProfile | null>(null);
  const [customerOrders, setCustomerOrders] = useState<Order[]>([]);
  const [customerReviews, setCustomerReviews] = useState<ProductReview[]>([]);
  const [adminOrders, setAdminOrders] = useState<AdminOrder[]>([]);
  const [adminCustomers, setAdminCustomers] = useState<AdminCustomer[]>([]);
  const [adminStaff, setAdminStaff] = useState<AppProfile[]>([]);
  const [adminProductReviews, setAdminProductReviews] = useState<AdminProductReview[]>([]);
  const [viewAfterLogin, setViewAfterLogin] = useState<View | null>(null);
  const [catalogCategory, setCatalogCategory] = useState('All');

  async function refreshCustomerData() {
    const [loadedProducts, loadedOrders, loadedProfile] = await Promise.all([
      fetchProducts(), fetchMyOrders(), fetchCurrentProfile(),
    ]);
    const loadedReviews = await fetchMyProductReviews(loadedOrders);
    setProducts(loadedProducts); setCustomerOrders(loadedOrders); setCustomerReviews(loadedReviews); setProfile(loadedProfile);
  }

  async function refreshAdminData() {
    const loadedProfile = await fetchCurrentProfile();
    if (!loadedProfile || !loadedProfile.isActive) throw new Error('This account is inactive.');
    const loadedProducts = await fetchAdminProducts();
    setProfile(loadedProfile);
    setProducts(loadedProducts);
    if (loadedProfile.role === 'admin') {
      const [loadedOrders, loadedCustomers, loadedStaff, loadedReviews] = await Promise.all([fetchAdminOrders(), fetchAdminCustomers(), fetchAdminStaff(), fetchAdminProductReviews()]);
      setAdminOrders(loadedOrders); setAdminCustomers(loadedCustomers); setAdminStaff(loadedStaff); setAdminProductReviews(loadedReviews);
    } else if (loadedProfile.role === 'sales_manager') {
      const [loadedOrders, loadedCustomers] = await Promise.all([fetchAdminOrders(), fetchAdminCustomers()]);
      setAdminOrders(loadedOrders); setAdminCustomers(loadedCustomers); setAdminStaff([]);
    } else if (loadedProfile.role === 'inventory_manager') {
      setAdminOrders([]); setAdminCustomers([]); setAdminStaff([]);
    } else throw new Error('This account does not have management access.');
    return loadedProfile;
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
        if (!loadedProfile || !loadedProfile.isActive) { await supabase.auth.signOut(); return; }
        const isAdmin = ['admin', 'sales_manager', 'inventory_manager'].includes(loadedProfile.role);
        const loadedProducts = isAdmin ? await fetchAdminProducts() : await fetchProducts();
        if (!active) return;
        setProfile(loadedProfile); setProducts(loadedProducts);
        if (isAdmin && loadedProfile.role === 'admin') {
          const [loadedOrders, loadedCustomers, loadedStaff, loadedReviews] = await Promise.all([fetchAdminOrders(), fetchAdminCustomers(), fetchAdminStaff(), fetchAdminProductReviews()]);
          if (!active) return;
          setAdminOrders(loadedOrders); setAdminCustomers(loadedCustomers); setAdminStaff(loadedStaff); setAdminProductReviews(loadedReviews);
        } else if (isAdmin && loadedProfile.role === 'sales_manager') {
          const [loadedOrders, loadedCustomers] = await Promise.all([fetchAdminOrders(), fetchAdminCustomers()]);
          if (!active) return;
          setAdminOrders(loadedOrders); setAdminCustomers(loadedCustomers); setAdminStaff([]);
        } else if (isAdmin) {
          setAdminOrders([]); setAdminCustomers([]); setAdminStaff([]);
        } else {
          const loadedOrders = await fetchMyOrders();
          const loadedReviews = await fetchMyProductReviews(loadedOrders);
          if (!active) return;
          setCustomerOrders(loadedOrders); setCustomerReviews(loadedReviews);
        }
        const initialView: View = loadedProfile.role === 'sales_manager' ? 'admin-customers'
          : loadedProfile.role === 'inventory_manager' ? 'admin-products'
          : isAdmin ? 'admin-dashboard' : 'home';
        setState(s => ({ ...s, isLoggedIn: true, isAdmin, currentView: initialView }));
      } catch (error) {
        console.error('Unable to restore the session:', error);
      }
    }
    restoreSession();
    return () => { active = false; };
  }, []);

  function openCatalog(category = 'All') {
    setCatalogCategory(category);
    navigate('catalog');
  }

  function navigate(view: View) {
    if (!state.isLoggedIn && ['checkout', 'my-orders', 'customer-profile'].includes(view)) {
      setViewAfterLogin(view);
      setState(s => ({ ...s, currentView: 'login' }));
      return;
    }
    let destination = view;
    if (state.isAdmin && profile) {
      const role = profile.role;
      const allowed = role === 'admin' ? ADMIN_VIEWS.includes(view)
        : role === 'sales_manager' ? ['admin-customers', 'admin-transactions', 'admin-reports', 'admin-profile'].includes(view)
        : role === 'inventory_manager' ? ['admin-products', 'admin-add-product', 'admin-edit-product', 'admin-inventory', 'admin-profile'].includes(view)
        : false;
      if (!allowed) destination = role === 'sales_manager' ? 'admin-customers' : role === 'inventory_manager' ? 'admin-products' : 'admin-dashboard';
    }
    setState(s => ({ ...s, currentView: destination, showLogoutModal: false }));
    if (state.isAdmin && ADMIN_VIEWS.includes(destination)) refreshAdminData().catch(error => console.error('Unable to refresh management data:', error));
    if (!state.isAdmin && destination === 'my-orders') {
      Promise.all([fetchMyOrders(), fetchProducts()])
        .then(([loadedOrders, loadedProducts]) => { setCustomerOrders(loadedOrders); setProducts(loadedProducts); })
        .catch(error => console.error('Unable to refresh customer orders:', error));
    }
  }

  async function handleLogin(isAdmin: boolean) {
    setState(s => ({ ...s, isLoggedIn: true, isAdmin }));
    try {
      if (isAdmin) {
        const loadedProfile = await refreshAdminData();
        const initialView: View = loadedProfile.role === 'sales_manager' ? 'admin-customers'
          : loadedProfile.role === 'inventory_manager' ? 'admin-products' : 'admin-dashboard';
        setState(s => ({ ...s, currentView: initialView }));
      } else {
        await refreshCustomerData();
        const destination = viewAfterLogin || 'home';
        setViewAfterLogin(null);
        setState(s => ({ ...s, currentView: destination }));
      }
    } catch (error) {
      console.error('Unable to load account data:', error);
      window.alert(error instanceof Error ? error.message : 'Unable to load account data.');
    }
  }

  async function handleLogout() {
    await supabase?.auth.signOut();
    setState({ ...initialState }); setLastOrder(null); setProfile(null);
    setCustomerOrders([]); setCustomerReviews([]); setAdminOrders([]); setAdminCustomers([]); setAdminStaff([]); setAdminProductReviews([]);
    setProducts(await fetchProducts().catch(() => []));
  }

  function addToCart(product: Product, qty = 1, variant?: ProductVariant) {
    const selectedVariant = variant || product.variants?.[0];
    if (!selectedVariant) { window.alert('This product has no available pack or size options yet.'); return; }
    const alreadyInCart = state.cart.find(item => item.product.id === product.id && item.variant.id === selectedVariant.id)?.quantity || 0;
    if (selectedVariant.stock <= 0) { window.alert('This option is out of stock.'); return; }
    if (alreadyInCart + qty > selectedVariant.stock) {
      window.alert(`Only ${selectedVariant.stock} unit(s) of ${selectedVariant.label} are available.`);
      return;
    }
    setState(s => {
      const existing = s.cart.find(item => item.product.id === product.id && item.variant.id === selectedVariant.id);
      if (existing) {
        return { ...s, cart: s.cart.map(item =>
          item.product.id === product.id && item.variant.id === selectedVariant.id
            ? { ...item, quantity: item.quantity + qty } : item
        ) };
      }
      return { ...s, cart: [...s.cart, { product, variant: selectedVariant, quantity: qty }] };
    });
  }

  function updateCartQty(productId: string, qty: number, variantId: string) {
    const item = state.cart.find(cartItem => cartItem.product.id === productId && cartItem.variant.id === variantId);
    if (!item) return;
    if (qty > item.variant.stock) window.alert(`Only ${item.variant.stock} units of this option are available.`);
    const safeQty = Math.max(1, Math.min(qty, item.variant.stock));
    setState(s => ({ ...s, cart: s.cart.map(cartItem =>
      cartItem.product.id === productId && cartItem.variant.id === variantId
        ? { ...cartItem, quantity: safeQty } : cartItem
    ) }));
  }

  function removeFromCart(productId: string, variantId: string) {
    setState(s => ({ ...s, cart: s.cart.filter(item => !(item.product.id === productId && item.variant.id === variantId)) }));
  }

  async function placeOrder(details: { name: string; contact: string; address: string; paymentMethod: string }) {
    const cartSnapshot = [...state.cart];
    if (!cartSnapshot.length) throw new Error('Your cart is empty.');

    const currentProducts = await fetchProducts();
    const unavailableItems = cartSnapshot.flatMap(item => {
      const liveProduct = currentProducts.find(product => product.databaseId === item.product.databaseId);
      const liveVariant = liveProduct?.variants.find(variant => variant.id === item.variant.id);
      if (!liveProduct || !liveVariant) return [`${item.product.name} (${item.variant.label}) is no longer available.`];
      if (liveVariant.stock < item.quantity) return [`${item.product.name} (${item.variant.label}) now has only ${liveVariant.stock} unit(s) available.`];
      return [];
    });
    if (unavailableItems.length) {
      throw new Error(`Please review your cart before checking out: ${unavailableItems.join(' ')}`);
    }

    const updatedProfile = await saveCurrentProfile({
      name: details.name,
      phone: details.contact,
      address: details.address,
    });
    setProfile(updatedProfile);

    const result = await submitOrder(cartSnapshot, details);
    const order: Order = {
      id: result.order_number,
      items: cartSnapshot,
      subtotal: cartSnapshot.reduce((sum, item) => sum + item.variant.price * item.quantity, 0),
      shippingFee: Number(result.total) - cartSnapshot.reduce((sum, item) => sum + item.variant.price * item.quantity, 0),
      total: Number(result.total),
      date: new Date().toLocaleDateString('en-PH', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        timeZone: 'Asia/Manila',
      }),
      status: 'Pending',
      paymentMethod: details.paymentMethod,
      deliveryAddress: details.address,
    };

    // Once the database confirms checkout, clear the cart and show confirmation.
    // A later refresh failure must not make the customer think the order failed.
    setLastOrder(order);
    setState(s => ({ ...s, cart: [] }));

    try {
      const [loadedProducts, loadedOrders] = await Promise.all([fetchProducts(), fetchMyOrders()]);
      setProducts(loadedProducts);
      setCustomerOrders(loadedOrders);
      const savedOrder = loadedOrders.find(saved => saved.id === result.order_number);
      if (savedOrder) setLastOrder(savedOrder);
    } catch (refreshError) {
      console.error('Order was placed, but the screen refresh failed:', refreshError);
    }
  }

  function selectProduct(product: Product) {
    setState(s => ({ ...s, selectedProduct: product }));
  }

  function setEditingProduct(product: Product) {
    setState(s => ({ ...s, editingProduct: product }));
  }

  async function handleSaveProduct(details: Parameters<typeof saveProduct>[0]) {
    setProducts(await saveProduct(details));
    setState(s => ({ ...s, currentView: 'admin-products', editingProduct: null }));
  }

  async function handleArchiveProduct(product: Product) {
    if (!product.databaseId) throw new Error('This product is missing its database ID.');
    setProducts(await archiveProduct(product.databaseId));
  }

  async function handleRestoreProduct(product: Product) {
    if (!product.databaseId) throw new Error('This product is missing its database ID.');
    setProducts(await restoreProduct(product.databaseId));
  }

  async function handleChangeProductStatus(product: Product, status: 'Active' | 'Inactive') {
    if (!product.databaseId) throw new Error('This product is missing its database ID.');
    setProducts(await setProductStatus(product.databaseId, status));
  }

  async function handleStockChange(variantId: string, quantityChange: number, movementType: 'restock' | 'adjustment', note: string) {
    setProducts(await adjustProductStock(variantId, quantityChange, movementType, note));
  }

  async function handleCancelCustomerOrder(orderId: string, reason: string) {
    await cancelCustomerOrder(orderId, reason);
    const [loadedOrders, loadedProducts] = await Promise.all([fetchMyOrders(), fetchProducts()]);
    setCustomerOrders(loadedOrders);
    setProducts(loadedProducts);
  }

  async function handleUpdateOrderStatus(orderId: string, status: Order['status']) {
    setAdminOrders(await updateOrderStatus(orderId, status));
  }

  async function handleUpdatePaymentStatus(orderId: string, status: AdminOrder['paymentStatus']) {
    setAdminOrders(await updateOrderPaymentStatus(orderId, status));
  }

  async function handleSaveProfile(details: { name: string; phone: string; address: string }) {
    setProfile(await saveCurrentProfile(details));
  }

  async function handleSaveAdminProfile(name: string) {
    setProfile(await saveCurrentProfile({ name, phone: profile?.phone || '', address: profile?.address || '' }));
  }

  async function handleSaveCustomer(details: { id: string; name: string; phone: string; address: string }) {
    setAdminCustomers(await saveAdminCustomer(details));
  }

  async function handleChangeAccountAccess(userId: string, role: string, isActive: boolean) {
    const [loadedCustomers, loadedStaff] = await updateAccountAccess(userId, role, isActive);
    setAdminCustomers(loadedCustomers); setAdminStaff(loadedStaff);
  }

  async function handleCreateStaff(details: { fullName: string; email: string; password: string; role: 'sales_manager' | 'inventory_manager' }) {
    const loadedStaff = await createStaffAccount(details);
    setAdminStaff(loadedStaff);
  }

  async function handleChangePassword(password: string) {
    await updateCurrentPassword(password);
  }

  const { currentView, cart, isAdmin, selectedProduct, editingProduct, showLogoutModal } = state;

  if ((ADMIN_VIEWS.includes(currentView) || isAdmin) && !state.isLoggedIn) {
    return <LoginPage onNavigate={navigate} onLogin={handleLogin} />;
  }

  if (ADMIN_VIEWS.includes(currentView) || isAdmin) {
    const adminContent = (() => {
      switch (currentView) {
        case 'admin-dashboard': return <DashboardPage products={products} orders={adminOrders} customers={adminCustomers} onNavigate={navigate} />;
        case 'admin-products': return <ProductsPage products={products} onNavigate={navigate} onEditProduct={setEditingProduct} onArchiveProduct={handleArchiveProduct} onRestoreProduct={handleRestoreProduct} onChangeStatus={handleChangeProductStatus} />;
        case 'admin-add-product': return <AddProductPage onNavigate={navigate} onSave={handleSaveProduct} />;
        case 'admin-edit-product': return <EditProductPage product={editingProduct} onNavigate={navigate} onSave={handleSaveProduct} />;
        case 'admin-customers': return <CustomersPage customers={adminCustomers} onSave={handleSaveCustomer} onChangeAccess={handleChangeAccountAccess} />;
        case 'admin-transactions': return <TransactionsPage orders={adminOrders} onUpdateOrderStatus={handleUpdateOrderStatus} onUpdatePaymentStatus={handleUpdatePaymentStatus} />;
        case 'admin-inventory': return <InventoryPage products={products.filter(product => !product.isArchived)} onAdjustStock={handleStockChange} />;
        case 'admin-reports': return <ReportsPage products={products} orders={adminOrders} customers={adminCustomers} />;
        case 'admin-reviews': return <ReviewsPage reviews={adminProductReviews} />;
        case 'admin-staff': return <StaffPage staff={adminStaff} onChangeAccess={handleChangeAccountAccess} onCreateStaff={handleCreateStaff} />;
        case 'admin-profile': return <AdminProfilePage profile={profile} onSave={handleSaveAdminProfile} onUpdatePassword={handleChangePassword} />;
        default: return <DashboardPage products={products} orders={adminOrders} onNavigate={navigate} />;
      }
    })();

    return (
      <>
        <AdminLayout currentView={currentView} onNavigate={navigate} onShowLogout={() => setState(s => ({ ...s, showLogoutModal: true }))} profileName={profile?.name || ''} profileRole={profile?.role || 'admin'}>
          {adminContent}
        </AdminLayout>
        {showLogoutModal && <LogoutModal onConfirm={handleLogout} onCancel={() => setState(s => ({ ...s, showLogoutModal: false }))} />}
      </>
    );
  }

  if (currentView === 'login') return <LoginPage onNavigate={navigate} onLogin={handleLogin} />;

  const customerContent = (() => {
    switch (currentView) {
      case 'home': return <HomePage products={products} onNavigate={navigate} onOpenCatalog={openCatalog} onSelectProduct={selectProduct} onAddToCart={addToCart} />;
      case 'catalog': return <CatalogPage products={products} initialCategory={catalogCategory} onNavigate={navigate} onSelectProduct={selectProduct} onAddToCart={addToCart} />;
      case 'product-detail': return <ProductDetailPage product={selectedProduct} onNavigate={navigate} onAddToCart={addToCart} />;
      case 'cart': return <CartPage cart={cart} onNavigate={navigate} onUpdateQty={updateCartQty} onRemove={removeFromCart} />;
      case 'checkout': return <CheckoutPage
        cart={cart}
        onNavigate={navigate}
        onPlaceOrder={placeOrder}
        initialDetails={profile ? { name: profile.name, contact: profile.phone, address: profile.address } : undefined}
      />;
      case 'order-confirmation': return <OrderConfirmationPage lastOrder={lastOrder} onNavigate={navigate} />;
      case 'customer-profile': return <CustomerProfilePage profile={profile} orders={customerOrders} onNavigate={navigate} onSave={handleSaveProfile} />;
      case 'my-orders': return <MyOrdersPage onNavigate={navigate} orders={customerOrders} reviews={customerReviews} onSaveReview={async (orderId, productId, rating, review) => { await saveProductReview(orderId, productId, rating, review); const [latestOrders, latestReviews] = await Promise.all([fetchMyOrders(), fetchMyProductReviews()]); setCustomerOrders(latestOrders); setCustomerReviews(latestReviews); }} onCancelOrder={handleCancelCustomerOrder} />;
      default: return <HomePage products={products} onNavigate={navigate} onOpenCatalog={openCatalog} onSelectProduct={selectProduct} onAddToCart={addToCart} />;
    }
  })();

  return (
    <CustomerLayout currentView={currentView} onNavigate={navigate} onLogout={handleLogout} cartItems={cart} profileName={profile?.name || ''} isLoggedIn={state.isLoggedIn}>
      {customerContent}
    </CustomerLayout>
  );
}
