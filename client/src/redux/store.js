import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slices/authSlice'
import productReducer from './slices/productSlice'
import presetReducer from './slices/presetSlice'
import catalogReducer from './slices/catalogSlice'
import { getToken, clearAuth } from '../services/api'

// ─── User Loader ──────────────────────────────────────────────────────────────
const getUser = () => {
  try {
    const auth = localStorage.getItem('catalogai_auth')
    if (auth) {
      const p = JSON.parse(auth)
      if (p?.user) return p.user
    }
    const u = localStorage.getItem('catalogai_user')
    if (u && u !== 'undefined') return JSON.parse(u)
  } catch (_) {}
  return null
}

// ─── Pre-load auth from cookies and localStorage ─────────────────────────────
const savedToken = getToken()
const savedUser = getUser()

const preloadedState = savedToken
  ? {
      auth: {
        user: savedUser,
        token: savedToken,
        isAuthenticated: true,
        loading: false,
        error: null,
      },
    }
  : undefined

// ─── Middleware: sync auth state to localStorage on auth actions ─────────────
const persistAuthMiddleware = (storeAPI) => (next) => (action) => {
  const result = next(action)
  if (action.type?.startsWith('auth/')) {
    const { auth } = storeAPI.getState()
    if (auth.isAuthenticated && auth.token) {
      try {
        localStorage.setItem('catalogai_auth', JSON.stringify({
          token: auth.token,
          user: auth.user,
          isAuthenticated: true
        }))
        localStorage.setItem('catalogai_token', auth.token)
        localStorage.setItem('catalogai_user', JSON.stringify(auth.user))
        
        // Also set the cookie manually on frontend just in case
        document.cookie = `catalogai_token=${auth.token}; path=/; max-age=${30 * 24 * 60 * 60}`
      } catch (e) {
        console.warn('Could not save auth state:', e.message)
      }
    } else if (action.type === 'auth/logout') {
      clearAuth()
    }
  }
  return result
}

export const store = configureStore({
  reducer: {
    auth: authReducer,
    products: productReducer,
    presets: presetReducer,
    catalog: catalogReducer,
  },
  preloadedState,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }).concat(persistAuthMiddleware),
})

export default store
