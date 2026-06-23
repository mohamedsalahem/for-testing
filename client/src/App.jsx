import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import Layout from './components/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import HomePage from './pages/HomePage.jsx'
import ProductsPage from './pages/ProductsPage.jsx'
import CategoryPage from './pages/CategoryPage.jsx'
import WomenPage from './pages/WomenPage.jsx'
import MenPage from './pages/MenPage.jsx'
import ProductDetailPage from './pages/ProductDetailPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx'
import ResetPasswordPage from './pages/ResetPasswordPage.jsx'
import VerifyEmailPage from './pages/VerifyEmailPage.jsx'
import CartPage from './pages/CartPage.jsx'
import WishlistPage from './pages/WishlistPage.jsx'
import BrandsPage from './pages/BrandsPage.jsx'
import BrandDetailPage from './pages/BrandDetailPage.jsx'
import AccountPage from './pages/AccountPage.jsx'
import TrendsPage from './pages/TrendsPage.jsx'
import TrendDetailPage from './pages/TrendDetailPage.jsx'
import NewArrivalsPage from './pages/NewArrivalsPage.jsx'
import ClearancePage from './pages/ClearancePage.jsx'
import ExclusivesPage from './pages/ExclusivesPage.jsx'
import SneakersPage from './pages/SneakersPage.jsx'
import SportPage from './pages/SportPage.jsx'
import LuxuryPage from './pages/LuxuryPage.jsx'
import BagsPage from './pages/BagsPage.jsx'
import BeautyPage from './pages/BeautyPage.jsx'
import HelpPage from './pages/HelpPage.jsx'
import FAQPage from './pages/FAQPage.jsx'
import TermsPage from './pages/TermsPage.jsx'
import GiftVoucherPage from './pages/GiftVoucherPage.jsx'
import StudentPage from './pages/StudentPage.jsx'
import PrivacyPolicyPage from './pages/PrivacyPolicyPage.jsx'
import ReturnsPage from './pages/ReturnsPage.jsx'
import DataProtectionPage from './pages/DataProtectionPage.jsx'
import EcoFriendlyPage from './pages/EcoFriendlyPage.jsx'
import CheckoutPage from './pages/CheckoutPage.jsx'
import OrderConfirmationPage from './pages/OrderConfirmationPage.jsx'
import OrdersPage from './pages/OrdersPage.jsx'
import OrderDetailPage from './pages/OrderDetailPage.jsx'
import NotFound from './pages/NotFound.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'

function App() {
  return (
    <ErrorBoundary>
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/:gender/:subcategory" element={<CategoryPage />} />
            <Route path="/women" element={<WomenPage />} />
            <Route path="/men" element={<MenPage />} />
            <Route path="/children" element={<CategoryPage />} />
            <Route path="/products/:slug" element={<ProductDetailPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/password_forgotten" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/wishlist" element={<ProtectedRoute><WishlistPage /></ProtectedRoute>} />
            <Route path="/account" element={<ProtectedRoute><AccountPage /></ProtectedRoute>} />
            <Route path="/brands" element={<BrandsPage />} />
            <Route path="/brands/:slug" element={<BrandDetailPage />} />
            <Route path="/trends" element={<TrendsPage />} />
            <Route path="/trends/:id" element={<TrendDetailPage />} />
            <Route path="/new-arrivals" element={<NewArrivalsPage />} />
            <Route path="/clearance" element={<ClearancePage />} />
            <Route path="/exclusives" element={<ExclusivesPage />} />
            <Route path="/sneakers" element={<SneakersPage />} />
            <Route path="/sport" element={<SportPage />} />
            <Route path="/luxury" element={<LuxuryPage />} />
            <Route path="/bags" element={<BagsPage />} />
            <Route path="/beauty" element={<BeautyPage />} />
            <Route path="/help" element={<HelpPage />} />
            <Route path="/faq" element={<FAQPage />} />
            <Route path="/terms-and-conditions" element={<TermsPage />} />
            <Route path="/gift-voucher" element={<GiftVoucherPage />} />
            <Route path="/student" element={<StudentPage />} />
            <Route path="/privacy" element={<PrivacyPolicyPage />} />
            <Route path="/returns" element={<ReturnsPage />} />
            <Route path="/data-protection" element={<DataProtectionPage />} />
            <Route path="/eco-friendly" element={<EcoFriendlyPage />} />
            <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
            <Route path="/order-confirmation" element={<OrderConfirmationPage />} />
            <Route path="/orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
            <Route path="/orders/:id" element={<ProtectedRoute><OrderDetailPage /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
    </ErrorBoundary>
  )
}

export default App
