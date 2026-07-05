import { Routes, Route, Navigate } from 'react-router-dom'
import { AdminProvider } from '../context/AdminContext'
import AdminLayout from '../layouts/AdminLayout'
import LoginPage from '../pages/LoginPage'
import DashboardPage from '../pages/DashboardPage'
import ProductsPage from '../pages/ProductsPage'
import ProductFormPage from '../pages/ProductFormPage'
import CategoriesPage from '../pages/CategoriesPage'
import BrandsPage from '../pages/BrandsPage'
import OrdersPage from '../pages/OrdersPage'
import OrderDetailPage from '../pages/OrderDetailPage'
import UsersPage from '../pages/UsersPage'
import ReviewsPage from '../pages/ReviewsPage'
import CouponsPage from '../pages/CouponsPage'
import PagesPage from '../pages/PagesPage'
import GiftCardsPage from '../pages/GiftCardsPage'
import TrendsPage from '../pages/TrendsPage'
import BannersPage from '../pages/BannersPage'
import InfluencersPage from '../pages/InfluencersPage'
import HomeBrandsPage from '../pages/HomeBrandsPage'
import NewslettersPage from '../pages/NewslettersPage'
import SponsorsPage from '../pages/SponsorsPage'
import ReturnsPage from '../pages/ReturnsPage'
import NotificationsPage from '../pages/NotificationsPage'
import AuditLogsPage from '../pages/AuditLogsPage'
import NewArrivalBannersPage from '../pages/NewArrivalBannersPage'
import InvoicesPage from '../pages/InvoicesPage'
import InvoiceDetailPage from '../pages/InvoiceDetailPage'

function ProtectedLayout({ children }) {
  return (
    <AdminLayout>
      {children}
    </AdminLayout>
  )
}

export default function AdminRoutes() {
  return (
    <AdminProvider>
      <Routes>
        <Route path="login" element={<LoginPage />} />
        <Route index element={<ProtectedLayout><DashboardPage /></ProtectedLayout>} />
        <Route path="products" element={<ProtectedLayout><ProductsPage /></ProtectedLayout>} />
        <Route path="products/new" element={<ProtectedLayout><ProductFormPage /></ProtectedLayout>} />
        <Route path="products/:id/edit" element={<ProtectedLayout><ProductFormPage /></ProtectedLayout>} />
        <Route path="categories" element={<ProtectedLayout><CategoriesPage /></ProtectedLayout>} />
        <Route path="brands" element={<ProtectedLayout><BrandsPage /></ProtectedLayout>} />
        <Route path="orders" element={<ProtectedLayout><OrdersPage /></ProtectedLayout>} />
        <Route path="orders/:id" element={<ProtectedLayout><OrderDetailPage /></ProtectedLayout>} />
        <Route path="users" element={<ProtectedLayout><UsersPage /></ProtectedLayout>} />
        <Route path="reviews" element={<ProtectedLayout><ReviewsPage /></ProtectedLayout>} />
        <Route path="coupons" element={<ProtectedLayout><CouponsPage /></ProtectedLayout>} />
        <Route path="pages" element={<ProtectedLayout><PagesPage /></ProtectedLayout>} />
        <Route path="gift-cards" element={<ProtectedLayout><GiftCardsPage /></ProtectedLayout>} />
        <Route path="trends" element={<ProtectedLayout><TrendsPage /></ProtectedLayout>} />
        <Route path="banners" element={<ProtectedLayout><BannersPage /></ProtectedLayout>} />
        <Route path="influencers" element={<ProtectedLayout><InfluencersPage /></ProtectedLayout>} />
        <Route path="home-brands" element={<ProtectedLayout><HomeBrandsPage /></ProtectedLayout>} />
        <Route path="newsletters" element={<ProtectedLayout><NewslettersPage /></ProtectedLayout>} />
        <Route path="sponsors" element={<ProtectedLayout><SponsorsPage /></ProtectedLayout>} />
        <Route path="returns" element={<ProtectedLayout><ReturnsPage /></ProtectedLayout>} />
        <Route path="notifications" element={<ProtectedLayout><NotificationsPage /></ProtectedLayout>} />
        <Route path="audit-logs" element={<ProtectedLayout><AuditLogsPage /></ProtectedLayout>} />
        <Route path="new-arrival-banners" element={<ProtectedLayout><NewArrivalBannersPage /></ProtectedLayout>} />
        <Route path="invoices" element={<ProtectedLayout><InvoicesPage /></ProtectedLayout>} />
        <Route path="invoices/:id" element={<ProtectedLayout><InvoiceDetailPage /></ProtectedLayout>} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </AdminProvider>
  )
}
