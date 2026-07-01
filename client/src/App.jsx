import { lazy, Suspense } from 'react'
import { HelmetProvider } from 'react-helmet-async'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import Layout from './components/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import { SEOHead } from './components/SEOHead.jsx'

const HomePage = lazy(() => import('./pages/HomePage.jsx'))
const ProductsPage = lazy(() => import('./pages/ProductsPage.jsx'))
const CategoryPage = lazy(() => import('./pages/CategoryPage.jsx'))
const WomenPage = lazy(() => import('./pages/WomenPage.jsx'))
const MenPage = lazy(() => import('./pages/MenPage.jsx'))
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage.jsx'))
const LoginPage = lazy(() => import('./pages/LoginPage.jsx'))
const RegisterPage = lazy(() => import('./pages/RegisterPage.jsx'))
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage.jsx'))
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage.jsx'))
const VerifyEmailPage = lazy(() => import('./pages/VerifyEmailPage.jsx'))
const CartPage = lazy(() => import('./pages/CartPage.jsx'))
const WishlistPage = lazy(() => import('./pages/WishlistPage.jsx'))
const BrandsPage = lazy(() => import('./pages/BrandsPage.jsx'))
const BrandDetailPage = lazy(() => import('./pages/BrandDetailPage.jsx'))
const AccountPage = lazy(() => import('./pages/AccountPage.jsx'))
const TrendsPage = lazy(() => import('./pages/TrendsPage.jsx'))
const TrendDetailPage = lazy(() => import('./pages/TrendDetailPage.jsx'))
const NewArrivalsPage = lazy(() => import('./pages/NewArrivalsPage.jsx'))
const ClearancePage = lazy(() => import('./pages/ClearancePage.jsx'))
const ExclusivesPage = lazy(() => import('./pages/ExclusivesPage.jsx'))
const SneakersPage = lazy(() => import('./pages/SneakersPage.jsx'))
const SportPage = lazy(() => import('./pages/SportPage.jsx'))
const LuxuryPage = lazy(() => import('./pages/LuxuryPage.jsx'))
const BagsPage = lazy(() => import('./pages/BagsPage.jsx'))
const BeautyPage = lazy(() => import('./pages/BeautyPage.jsx'))
const HelpPage = lazy(() => import('./pages/HelpPage.jsx'))
const FAQPage = lazy(() => import('./pages/FAQPage.jsx'))
const TermsPage = lazy(() => import('./pages/TermsPage.jsx'))
const GiftVoucherPage = lazy(() => import('./pages/GiftVoucherPage.jsx'))
const StudentPage = lazy(() => import('./pages/StudentPage.jsx'))
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage.jsx'))
const ReturnsPage = lazy(() => import('./pages/ReturnsPage.jsx'))
const DataProtectionPage = lazy(() => import('./pages/DataProtectionPage.jsx'))
const EcoFriendlyPage = lazy(() => import('./pages/EcoFriendlyPage.jsx'))
const AccessoriesPage = lazy(() => import('./pages/AccessoriesPage.jsx'))
const LargeSizesPage = lazy(() => import('./pages/LargeSizesPage.jsx'))
const AboutPage = lazy(() => import('./pages/AboutPage.jsx'))
const ContactPage = lazy(() => import('./pages/ContactPage.jsx'))
const SponsorPage = lazy(() => import('./pages/SponsorPage.jsx'))
const LegalMentionsPage = lazy(() => import('./pages/LegalMentionsPage.jsx'))
const MarketplacePage = lazy(() => import('./pages/MarketplacePage.jsx'))
const DigitalServiceActPage = lazy(() => import('./pages/DigitalServiceActPage.jsx'))
const MobileAppPage = lazy(() => import('./pages/MobileAppPage.jsx'))
const SearchResultsPage = lazy(() => import('./pages/SearchResultsPage.jsx'))
const TrendsFashionRedirect = lazy(() => import('./pages/TrendsFashionRedirect.jsx'))
const NotificationsPage = lazy(() => import('./pages/NotificationsPage.jsx'))
const CheckoutPage = lazy(() => import('./pages/CheckoutPage.jsx'))
const OrderConfirmationPage = lazy(() => import('./pages/OrderConfirmationPage.jsx'))
const OrdersPage = lazy(() => import('./pages/OrdersPage.jsx'))
const OrderDetailPage = lazy(() => import('./pages/OrderDetailPage.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))
const ForbiddenPage = lazy(() => import('./pages/ForbiddenPage.jsx'))
const ServerErrorPage = lazy(() => import('./pages/ServerErrorPage.jsx'))
const AdminRoutes = lazy(() => import('./admin/routes/AdminRoutes.jsx'))

function AppFallback() {
  return (
    <div id="parent">
      <div id="contenu" style={{ padding: '4em 0', textAlign: 'center' }}>
        <div style={{
          width: 40, height: 40, margin: '0 auto',
          border: '3px solid #e0e0e0', borderTopColor: '#333',
          borderRadius: '50%', animation: 'spin 0.8s linear infinite',
        }} />
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    </div>
  )
}

function App() {
  return (
    <HelmetProvider>
    <SEOHead />
    <ErrorBoundary>
    <AppProvider>
      <BrowserRouter>
        <Suspense fallback={<AppFallback />}>
        <Routes>
          <Route path="/admin/*" element={<AdminRoutes />} />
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
            <Route path="/accessories" element={<AccessoriesPage />} />
            <Route path="/large-sizes" element={<LargeSizesPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/sponsor" element={<SponsorPage />} />
            <Route path="/legal-mentions" element={<LegalMentionsPage />} />
            <Route path="/marketplace" element={<MarketplacePage />} />
            <Route path="/digital-service-act" element={<DigitalServiceActPage />} />
            <Route path="/mobile-app" element={<MobileAppPage />} />
            <Route path="/trends-fashion" element={<TrendsFashionRedirect />} />
            <Route path="/search" element={<SearchResultsPage />} />
            <Route path="/mobile/women" element={<Navigate to="/women" replace />} />
            <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
            <Route path="/order-confirmation" element={<OrderConfirmationPage />} />
            <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
            <Route path="/orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
            <Route path="/orders/:id" element={<ProtectedRoute><OrderDetailPage /></ProtectedRoute>} />
            <Route path="/403" element={<ForbiddenPage />} />
            <Route path="/500" element={<ServerErrorPage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
        </Suspense>
      </BrowserRouter>
    </AppProvider>
    </ErrorBoundary>
    </HelmetProvider>
  )
}

export default App
