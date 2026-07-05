import { NavLink } from 'react-router-dom'
import { useAdmin } from '../context/AdminContext'

const navItems = [
  { label: 'Dashboard', path: '/admin' },
  { label: 'Products', path: '/admin/products' },
  { label: 'Categories', path: '/admin/categories' },
  { label: 'Brands', path: '/admin/brands' },
  { label: 'Orders', path: '/admin/orders' },
  { label: 'Invoices', path: '/admin/invoices' },
  { label: 'Customers', path: '/admin/users' },
  { label: 'Reviews', path: '/admin/reviews' },
  { label: 'Coupons', path: '/admin/coupons' },
  { label: 'Gift Cards', path: '/admin/gift-cards' },
  { label: 'CMS Pages', path: '/admin/pages' },
  { label: 'Trends', path: '/admin/trends' },
  { label: 'Banners', path: '/admin/banners' },
  { label: 'Influencers', path: '/admin/influencers' },
  { label: 'Home Brands', path: '/admin/home-brands' },
  { label: 'Newsletter', path: '/admin/newsletters' },
  { label: 'Sponsors', path: '/admin/sponsors' },
  { label: 'New Arrival Banners', path: '/admin/new-arrival-banners' },
  { label: 'Returns', path: '/admin/returns' },
  { label: 'Notifications', path: '/admin/notifications' },
  { label: 'Audit Logs', path: '/admin/audit-logs' },
]

export default function Sidebar() {
  const { user } = useAdmin()
  return (
    <aside style={styles.sidebar}>
      <div style={styles.logo}>
        <span style={{ fontSize: 20, fontWeight: 700 }}>Admin Panel</span>
      </div>
      <div style={styles.userInfo}>
        {user?.firstName || user?.email || 'Admin'}
      </div>
      <nav style={styles.nav}>
        {navItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/admin'}
            style={({ isActive }) => ({
              ...styles.navItem,
              backgroundColor: isActive ? '#1e40af' : 'transparent',
              fontWeight: isActive ? 600 : 400,
            })}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}

const styles = {
  sidebar: {
    width: 240,
    minWidth: 240,
    height: '100vh',
    backgroundColor: '#1e293b',
    color: '#fff',
    display: 'flex',
    flexDirection: 'column',
    overflowY: 'auto',
  },
  logo: {
    padding: '16px 20px',
    borderBottom: '1px solid #334155',
  },
  userInfo: {
    padding: '10px 20px',
    fontSize: 13,
    color: '#94a3b8',
    borderBottom: '1px solid #334155',
  },
  nav: {
    flex: 1,
    padding: '8px 0',
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    padding: '10px 20px',
    color: '#e2e8f0',
    textDecoration: 'none',
    fontSize: 14,
    transition: 'background-color 0.15s',
  },
}
