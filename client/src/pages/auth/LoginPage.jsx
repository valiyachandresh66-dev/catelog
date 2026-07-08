import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import { loginStart, loginSuccess, loginFailure } from '../../redux/slices/authSlice'
import { authService } from '../../services/endpoints'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { loading } = useSelector((state) => state.auth)

  const { register, handleSubmit, formState: { errors } } = useForm()

  const onSubmit = async (data) => {
    dispatch(loginStart())
    try {
      const res = await authService.login(data)
      dispatch(loginSuccess(res.data))
      toast.success('Welcome back! 👋')
      navigate('/products')
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed'
      dispatch(loginFailure(msg))
      toast.error(msg)
    }
  }

  return (
    <div className="rounded-2xl p-8" style={{ backgroundColor: 'var(--card-bg)', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', border: '1px solid rgba(184,204,187,0.4)' }}>
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-6 lg:hidden">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'var(--primary-teal)' }}>
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <span className="font-display font-bold text-lg" style={{ color: '#1e2922' }}>CatalogAI</span>
        </div>
        <h2 className="font-display font-bold text-3xl" style={{ color: '#1e2922' }}>Welcome back</h2>
        <p className="mt-2" style={{ color: 'var(--text-muted)' }}>Sign in to your account to continue</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div>
          <label className="block text-sm font-medium mb-2" style={{ color: '#334039' }}>Email address</label>
          <input
            id="login-email"
            type="email"
            className="input"
            style={errors.email ? { borderColor: 'var(--danger)', boxShadow: '0 0 0 3px rgba(255,77,79,0.1)' } : {}}
            placeholder="you@example.com"
            {...register('email', {
              required: 'Email is required',
              pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' },
            })}
          />
          {errors.email && <p className="mt-1.5 text-xs" style={{ color: 'var(--danger)' }}>{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium mb-2" style={{ color: '#334039' }}>Password</label>
          <input
            id="login-password"
            type="password"
            className="input"
            style={errors.password ? { borderColor: 'var(--danger)', boxShadow: '0 0 0 3px rgba(255,77,79,0.1)' } : {}}
            placeholder="Enter your password"
            {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'Min 6 characters' } })}
          />
          {errors.password && <p className="mt-1.5 text-xs" style={{ color: 'var(--danger)' }}>{errors.password.message}</p>}
        </div>

        <motion.button
          id="login-submit"
          type="submit"
          disabled={loading}
          className="btn-primary w-full justify-center py-3"
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              Signing in...
            </>
          ) : (
            'Sign In'
          )}
        </motion.button>
      </form>

      <p className="mt-6 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
        Don&apos;t have an account?{' '}
        <Link to="/register" className="font-semibold transition-colors" style={{ color: 'var(--primary-teal)' }}>
          Sign up for free
        </Link>
      </p>
    </div>
  )
}
