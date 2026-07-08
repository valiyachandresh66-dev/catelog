import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { motion } from 'framer-motion'
import { loginSuccess } from '../../redux/slices/authSlice'
import { authService } from '../../services/endpoints'
import toast from 'react-hot-toast'
import { useState } from 'react'

export default function RegisterPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm()

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      // Register then auto-login
      await authService.register({ name: data.name, email: data.email, password: data.password })
      const loginRes = await authService.login({ email: data.email, password: data.password })
      dispatch(loginSuccess(loginRes.data))
      toast.success('Account created! Welcome aboard 🎉')
      navigate('/products')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-6 lg:hidden">
          <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <span className="font-display font-bold text-lg text-surface-50">CatalogAI</span>
        </div>
        <h2 className="font-display font-bold text-3xl text-surface-50">Create account</h2>
        <p className="text-surface-400 mt-2">Start generating stunning catalogs today</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-surface-300 mb-2">Full Name</label>
          <input
            id="register-name"
            type="text"
            className={`input ${errors.name ? 'border-red-500' : ''}`}
            placeholder="John Doe"
            {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'Min 2 characters' } })}
          />
          {errors.name && <p className="mt-1.5 text-xs text-red-400">{errors.name.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-surface-300 mb-2">Email address</label>
          <input
            id="register-email"
            type="email"
            className={`input ${errors.email ? 'border-red-500' : ''}`}
            placeholder="you@example.com"
            {...register('email', {
              required: 'Email is required',
              pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' },
            })}
          />
          {errors.email && <p className="mt-1.5 text-xs text-red-400">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-surface-300 mb-2">Password</label>
          <input
            id="register-password"
            type="password"
            className={`input ${errors.password ? 'border-red-500' : ''}`}
            placeholder="At least 6 characters"
            {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'Min 6 characters' } })}
          />
          {errors.password && <p className="mt-1.5 text-xs text-red-400">{errors.password.message}</p>}
        </div>

        <motion.button
          id="register-submit"
          type="submit"
          disabled={loading}
          className="btn-primary w-full justify-center py-3"
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Creating account...
            </>
          ) : (
            'Create Account'
          )}
        </motion.button>
      </form>

      <p className="mt-6 text-center text-sm text-surface-400">
        Already have an account?{' '}
        <Link to="/login" className="text-brand-600 hover:text-brand-700 font-medium transition-colors">
          Sign in
        </Link>
      </p>
    </div>
  )
}
