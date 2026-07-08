import axios from 'axios'

const BASE_URL = '/api/v1'

// ─── Read token from cookies (most reliable — works even if localStorage blocked)
const getCookieToken = () => {
  try {
    const match = document.cookie.match(/(?:^|;\s*)catalogai_token=([^;]+)/)
    return match ? decodeURIComponent(match[1]) : null
  } catch (_) { return null }
}

// ─── Read token from localStorage as secondary fallback
const getLSToken = () => {
  try {
    const auth = localStorage.getItem('catalogai_auth')
    if (auth) {
      const p = JSON.parse(auth)
      if (p?.token && p.token !== 'undefined') return p.token
    }
    const t = localStorage.getItem('catalogai_token')
    if (t && t !== 'undefined' && t !== 'null') return t
  } catch (_) {}
  return null
}

export const getToken = () => getCookieToken() || getLSToken()

export const clearAuth = () => {
  // Clear cookie
  try { document.cookie = 'catalogai_token=; path=/; max-age=0' } catch (_) {}
  // Clear localStorage
  try {
    localStorage.removeItem('catalogai_auth')
    localStorage.removeItem('catalogai_token')
    localStorage.removeItem('catalogai_user')
  } catch (_) {}
}

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 60000,
  withCredentials: true, // Send cookies automatically with every request
})

// Attach JWT token to every request (belt-and-suspenders with cookie)
api.interceptors.request.use(
  (config) => {
    const token = getToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// On 401 — clear everything and redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearAuth()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api
