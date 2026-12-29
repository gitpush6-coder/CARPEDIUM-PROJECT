import { Routes, Route, Link } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout.jsx';
import AuthLayout from '../layouts/AuthLayout.jsx';
import AdminLayout from '../layouts/AdminLayout.jsx';
import ProtectedRoute from '../routes/ProtectedRoute.jsx';
import HomePage from '../features/home/pages/HomePage.jsx';
import CatalogPage from '../features/products/pages/CatalogPage.jsx';
import ShopPage from '../features/products/pages/ShopPage.jsx';
import CategoriesPage from '../features/categories/pages/CategoriesPage.jsx';
import CollectionsPage from '../features/collections/pages/CollectionsPage.jsx';
import ProductDetailsPage from '../features/products/pages/ProductDetailsPage.jsx';
import CatalogProductDetailsPage from '../features/products/pages/CatalogProductDetailsPage.jsx';
import CustomizePage from '../features/customization/pages/CustomizePage.jsx';
import CartPage from '../features/cart/pages/CartPage.jsx';
import WishlistPage from '../features/wishlist/pages/WishlistPage.jsx';
import CheckoutPage from '../features/checkout/pages/CheckoutPage.jsx';
import ProfilePage from '../features/profile/pages/ProfilePage.jsx';
import OrdersPage from '../features/orders/pages/OrdersPage.jsx';
import ContactPage from '../features/contact/pages/ContactPage.jsx';
import LoginPage from '../features/auth/pages/LoginPage.jsx';
import RegisterPage from '../features/auth/pages/RegisterPage.jsx';
import AdminLoginPage from '../features/admin/pages/AdminLoginPage.jsx';
import AdminDashboardPage from '../features/admin/dashboard/AdminDashboardPage.jsx';
import AdminProductsPage from '../features/admin/pages/AdminProductsPage.jsx';
import AdminCategoriesPage from '../features/admin/pages/AdminCategoriesPage.jsx';
import AdminCollectionsPage from '../features/admin/pages/AdminCollectionsPage.jsx';
import AdminBrandsPage from '../features/admin/pages/AdminBrandsPage.jsx';
import AdminOrdersPage from '../features/admin/pages/AdminOrdersPage.jsx';
import AdminDesignsPage from '../features/admin/pages/AdminDesignsPage.jsx';
import AdminCustomersPage from '../features/admin/pages/AdminCustomersPage.jsx';
import AdminCouponsPage from '../features/admin/pages/AdminCouponsPage.jsx';
import AdminEnquiriesPage from '../features/admin/pages/AdminEnquiriesPage.jsx';
import AdminInventoryPage from '../features/admin/pages/AdminInventoryPage.jsx';
import AdminPaymentsPage from '../features/admin/pages/AdminPaymentsPage.jsx';
import AdminReviewsPage from '../features/admin/pages/AdminReviewsPage.jsx';
import AdminReportsPage from '../features/admin/pages/AdminReportsPage.jsx';
import AdminSettingsPage from '../features/admin/pages/AdminSettingsPage.jsx';
import AdminProfilePage from '../features/admin/pages/AdminProfilePage.jsx';

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center">
      <h1 className="text-2xl font-semibold text-black">Page Not Found</h1>
      <p className="mt-2 text-sm text-neutral-600">The requested route does not exist.</p>
      <Link
        to="/"
        className="mt-6 inline-block bg-black px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-white"
      >
        Return Home
      </Link>
    </div>
  );
}

export default function AppRouter() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/catalog" element={<CatalogPage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/collections" element={<CollectionsPage />} />
        <Route path="/product/:slug" element={<ProductDetailsPage />} />
        <Route path="/catalog/:slug" element={<CatalogProductDetailsPage />} />
        <Route path="/customize" element={<CustomizePage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/account" element={<ProfilePage />} />
          <Route path="/orders" element={<OrdersPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/products" element={<AdminProductsPage />} />
          <Route path="/admin/categories" element={<AdminCategoriesPage />} />
          <Route path="/admin/collections" element={<AdminCollectionsPage />} />
          <Route path="/admin/brands" element={<AdminBrandsPage />} />
          <Route path="/admin/orders" element={<AdminOrdersPage />} />
          <Route path="/admin/designs" element={<AdminDesignsPage />} />
          <Route path="/admin/customers" element={<AdminCustomersPage />} />
          <Route path="/admin/coupons" element={<AdminCouponsPage />} />
          <Route path="/admin/enquiries" element={<AdminEnquiriesPage />} />
          <Route path="/admin/inventory" element={<AdminInventoryPage />} />
          <Route path="/admin/payments" element={<AdminPaymentsPage />} />
          <Route path="/admin/reviews" element={<AdminReviewsPage />} />
          <Route path="/admin/reports" element={<AdminReportsPage />} />
          <Route path="/admin/settings" element={<AdminSettingsPage />} />
          <Route path="/admin/profile" element={<AdminProfilePage />} />
        </Route>
      </Route>
    </Routes>
  );
}
