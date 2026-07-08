import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { lazy, Suspense } from 'react'

// Layouts
import AppLayout from './layouts/AppLayout'
import AuthLayout from './layouts/AuthLayout'

// Pages (lazy loaded)
const LoginPage = lazy(() => import('./pages/auth/LoginPage'))
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'))
const ProductListPage = lazy(() => import('./pages/products/ProductListPage'))
const CatalogGeneratorPage = lazy(() => import('./pages/generator/CatalogGeneratorPage'))
const CatalogHistoryPage = lazy(() => import('./pages/history/CatalogHistoryPage'))

// Loading fallback
const PageLoader = () => (
  <div className="flex items-center justify-center h-screen bg-surface-950">
    <div className="flex flex-col items-center gap-4">
      <div className="w-10 h-10 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" 
           style={{ borderWidth: 3 }} />
      <p className="text-surface-400 text-sm">Loading...</p>
    </div>
  </div>
)

// Protected Route wrapper
function ProtectedRoute({ children }) {
  const { isAuthenticated } = useSelector((state) => state.auth)
  return isAuthenticated ? children : <Navigate to="/login" replace />
}

// Public Route (redirect if already logged in)
function PublicRoute({ children }) {
  const { isAuthenticated } = useSelector((state) => state.auth)
  return !isAuthenticated ? children : <Navigate to="/products" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public auth routes */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
            <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
          </Route>

          {/* Protected app routes */}
          <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            <Route index element={<Navigate to="/products" replace />} />
            <Route path="/products" element={<ProductListPage />} />
            <Route path="/generator" element={<CatalogGeneratorPage />} />
            <Route path="/history" element={<CatalogHistoryPage />} />
          </Route>

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/products" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
