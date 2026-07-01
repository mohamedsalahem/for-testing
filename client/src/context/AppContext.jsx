import { createContext, useReducer, useContext, useEffect, useCallback } from 'react'
import { getUnreadCount } from '../api/notifications'

const AppContext = createContext(null)
const AppDispatch = createContext(null)

function generateGuestId() {
  return 'guest-' + crypto.randomUUID()
}

function getTokenExpiry() {
  try {
    const token = localStorage.getItem('token')
    if (!token) return 0
    const payload = JSON.parse(atob(token.split('.')[1]))
    return (payload.exp || 0) * 1000
  } catch { return 0 }
}

function loadInitialState() {
  let token = null
  let user = null
  let guestId = null
  let cart = []
  try {
    token = localStorage.getItem('token')
    const saved = localStorage.getItem('user')
    if (saved) user = JSON.parse(saved)
    if (token && getTokenExpiry() < Date.now()) {
      localStorage.removeItem('token')
      localStorage.removeItem('refreshToken')
      localStorage.removeItem('user')
      token = null
      user = null
    }
    guestId = localStorage.getItem('guestId')
    if (!guestId) {
      guestId = generateGuestId()
      localStorage.setItem('guestId', guestId)
    }
    const savedCart = localStorage.getItem('cart')
    if (savedCart) cart = JSON.parse(savedCart)
  } catch {}
  return { cart, wishlist: [], token, user, guestId, notificationUnreadCount: 0 }
}

const initialState = loadInitialState()

function persistCart(cart) {
  try {
    localStorage.setItem('cart', JSON.stringify(cart))
  } catch {}
}

function appReducer(state, action) {
  let next
  switch (action.type) {
    case 'CART_ADD': {
      const existing = state.cart.find((item) => item.id === action.payload.id)
      if (existing) {
        next = {
          ...state,
          cart: state.cart.map((item) =>
            item.id === action.payload.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          ),
        }
      } else {
        next = { ...state, cart: [...state.cart, { ...action.payload, quantity: 1 }] }
      }
      persistCart(next.cart)
      return next
    }
    case 'CART_REMOVE':
      next = { ...state, cart: state.cart.filter((item) => item.id !== action.payload) }
      persistCart(next.cart)
      return next
    case 'CART_UPDATE_QUANTITY':
      next = {
        ...state,
        cart: state.cart.map((item) =>
          item.id === action.payload.id
            ? { ...item, quantity: action.payload.quantity }
            : item
        ),
      }
      persistCart(next.cart)
      return next
    case 'SET_CART':
      next = { ...state, cart: action.payload }
      persistCart(next.cart)
      return next
    case 'CLEAR_CART':
      next = { ...state, cart: [] }
      persistCart([])
      return next
    case 'CLEAR_WISHLIST':
      return { ...state, wishlist: [] }
    case 'WISHLIST_TOGGLE': {
      const pid = action.payload.productId
      const exists = state.wishlist.find((item) => item.productId === pid)
      if (exists) {
        next = { ...state, wishlist: state.wishlist.filter((item) => item.productId !== pid) }
      } else {
        next = { ...state, wishlist: [...state.wishlist, action.payload] }
      }
      return next
    }
    case 'SET_USER':
      return { ...state, user: action.payload }
    case 'SET_TOKEN':
      return { ...state, token: action.payload }
    case 'SET_WISHLIST':
      return { ...state, wishlist: action.payload }
    case 'SET_NOTIFICATION_COUNT':
      return { ...state, notificationUnreadCount: action.payload }
    case 'LOGOUT':
      try {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        localStorage.removeItem('cart')
      } catch {}
      return { ...state, token: null, user: null, cart: [], wishlist: [], notificationUnreadCount: 0 }
    default:
      return state
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState)

  const refreshNotificationCount = useCallback(async () => {
    if (!state.user) {
      dispatch({ type: 'SET_NOTIFICATION_COUNT', payload: 0 })
      return
    }
    try {
      const data = await getUnreadCount()
      dispatch({ type: 'SET_NOTIFICATION_COUNT', payload: data.unreadCount })
    } catch {}
  }, [state.user])

  useEffect(() => {
    function handleLogout() {
      dispatch({ type: 'LOGOUT' })
    }
    window.addEventListener('auth:logout', handleLogout)
    return () => window.removeEventListener('auth:logout', handleLogout)
  }, [])

  useEffect(() => {
    if (!state.user) return
    refreshNotificationCount()
    const interval = setInterval(refreshNotificationCount, 30000)
    return () => clearInterval(interval)
  }, [state.user, refreshNotificationCount])

  return (
    <AppContext.Provider value={{ ...state, refreshNotificationCount }}>
      <AppDispatch.Provider value={dispatch}>
        {children}
      </AppDispatch.Provider>
    </AppContext.Provider>
  )
}

export function useApp() {
  return useContext(AppContext)
}

export function useAppDispatch() {
  return useContext(AppDispatch)
}
