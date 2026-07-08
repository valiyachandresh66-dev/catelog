import { Outlet } from 'react-router-dom'
import { motion } from 'framer-motion'

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex" style={{ backgroundColor: 'var(--bg-color)' }}>
      <div className="hidden lg:flex flex-col w-1/2 p-12 relative overflow-hidden" style={{ backgroundColor: '#1e2922' }}>
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl" style={{ backgroundColor: 'rgba(31,163,126,0.15)' }} />
          <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full blur-3xl" style={{ backgroundColor: 'rgba(31,163,126,0.08)' }} />
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--primary-teal)' }}>
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <span className="font-display font-bold text-xl text-white">CatalogAI</span>
          </div>

          <h1 className="font-display font-bold text-5xl text-white leading-tight mb-6">
            Create stunning<br />
            <span className="gradient-text">PDF Catalogs</span><br />
            in minutes
          </h1>
          <p className="text-lg leading-relaxed max-w-md" style={{ color: 'rgba(255,255,255,0.6)' }}>
            Professional product catalog generator with beautiful templates. Select products, choose presets, and generate print-ready PDFs instantly.
          </p>

          <div className="mt-12 flex flex-col gap-4">
            {[
              { icon: '🎨', text: 'Beautiful preset templates' },
              { icon: '📦', text: 'Manage your product library' },
              { icon: '⚡', text: 'Generate PDFs in seconds' },
              { icon: '📚', text: 'Full catalog history' },
            ].map((f, i) => (
              <motion.div
                key={i}
                className="flex items-center gap-3"
                style={{ color: 'rgba(255,255,255,0.75)' }}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 + 0.3 }}
              >
                <span className="text-xl">{f.icon}</span>
                <span className="text-sm font-medium">{f.text}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <motion.div
          className="w-full max-w-md"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Outlet />
        </motion.div>
      </div>
    </div>
  )
}
