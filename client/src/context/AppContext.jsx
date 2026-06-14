import { createContext, useReducer, useContext } from 'react'

const AppContext = createContext(null)
const AppDispatch = createContext(null)

const initialState = {
  cart: [],
  wishlist: [],
  user: null,
}

function appReducer(state, action) {
  switch (action.type) {
    case 'CART_ADD': {
      const existing = state.cart.find((item) => item.id === action.payload.id)
      if (existing) {
        return {
          ...state,
          cart: state.cart.map((item) =>
            item.id === action.payload.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          ),
        }
      }
      return { ...state, cart: [...state.cart, { ...action.payload, quantity: 1 }] }
    }
    case 'CART_REMOVE':
      return { ...state, cart: state.cart.filter((item) => item.id !== action.payload) }
    case 'CART_UPDATE_QUANTITY':
      return {
        ...state,
        cart: state.cart.map((item) =>
          item.id === action.payload.id
            ? { ...item, quantity: action.payload.quantity }
            : item
        ),
      }
    case 'WISHLIST_TOGGLE': {
      const exists = state.wishlist.find((item) => item.id === action.payload.id)
      if (exists) {
        return { ...state, wishlist: state.wishlist.filter((item) => item.id !== action.payload.id) }
      }
      return { ...state, wishlist: [...state.wishlist, action.payload] }
    }
    case 'SET_USER':
      return { ...state, user: action.payload }
    case 'LOGOUT':
      return { ...state, user: null }
    default:
      return state
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState)

  return (
    <AppContext.Provider value={state}>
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
