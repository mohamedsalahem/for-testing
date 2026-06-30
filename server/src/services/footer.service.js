const prisma = require('../db/prisma')

async function getFooter() {
  const totalBrands = await prisma.brand.count({ where: { isVisible: true } })

  return {
    newsletter: {
      title: 'Newsletter',
      subtitle: 'Receive a discount of',
      discount: '$5',
      description: 'and all our exclusive offers',
      genders: [
        { value: 'F', label: "Women's fashion" },
        { value: 'H', label: "Men's fashion" },
      ],
    },
    survey: {
      title: 'Your opinion counts',
      description: 'Help us improve our site by answering our satisfaction survey and receive',
      reward: '$10',
      link: '/contact',
    },
    panel: {
      description: 'For the chance to win',
      reward: '100 EUR',
      text: 'if you join our panel',
      link: 'https://net.panelvp.com',
      linkText: 'Have a go',
    },
    sponsor: {
      title: 'Win $10',
      link: '/sponsor',
      buttonText: 'Sponsor your friends',
    },
    student: {
      title: '20% off for students',
      link: '/student',
      buttonText: 'Register',
    },
    columns: [
      {
        title: 'Universe',
        links: [
          { label: 'Brands', link: '/brands' },
          { label: 'Bags', link: '/bags' },
          { label: 'Bags & accessories', link: '/accessories' },
          { label: 'New arrivals', link: '/new-arrivals' },
          { label: 'Outlet', link: '/clearance' },
          { label: 'Large sizes', link: '/large-sizes' },
          { label: 'Trends', link: '/trends-fashion?category=2' },
        ],
      },
      {
        title: 'Help & Contact',
        links: [
          { label: 'Contact', link: '/help' },
          { label: 'F.A.Q.', link: '/faq' },
          { label: 'Terms & Conditions', link: '/terms-and-conditions' },
          { label: 'Legal Mentions', link: '/legal-mentions' },
          { label: 'Data Protection Policy', link: '/data-protection' },
        ],
      },
      {
        title: 'Services',
        links: [
          { label: 'Marketplace', link: '/marketplace' },
        ],
      },
      {
        title: 'About',
        links: [
          { label: 'About Us', link: '/about' },
          { label: 'Digital Service Act', link: '/digital-service-act' },
          { label: 'Download the application for iOS and Android', link: '/mobile-app' },
          { label: 'Give a gift card, from $30 to $150', link: '/gift-voucher' },
        ],
      },
    ],
    social: {
      title: 'Follow us on',
      platforms: [
        { name: 'Facebook', icon: 'icon-facebook', link: '/help' },
        { name: 'Twitter', icon: 'icon-twitter', link: '/help' },
        { name: 'Instagram', icon: 'icon-instagram', link: '/help' },
      ],
    },
    topBrands: [
      { name: 'BIRKENSTOCK', slug: 'birkenstock', isBest: true },
      { name: 'adidas', slug: 'adidas', isBest: false },
      { name: 'Converse', slug: 'converse', isBest: false },
      { name: 'Crocs', slug: 'crocs', isBest: true },
      { name: 'Geox', slug: 'geox', isBest: false },
      { name: 'Puma', slug: 'puma', isBest: false },
      { name: 'Vans', slug: 'vans', isBest: false },
      { name: 'Timberland', slug: 'timberland', isBest: true },
      { name: 'Nike', slug: 'nike', isBest: false },
      { name: 'New Balance', slug: 'new-balance', isBest: false },
    ],
    totalBrands,
    flags: [
      { code: 'fr', label: 'France' },
      { code: 'gb', label: 'United Kingdom' },
      { code: 'it', label: 'Italia' },
      { code: 'es', label: 'España' },
      { code: 'de', label: 'Deutschland' },
    ],
  }
}

module.exports = { getFooter }