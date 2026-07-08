import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'

import { catalogService } from '../../services/endpoints'
import { setEditingCatalog, setHistoryPage, setHistorySearch } from '../../redux/slices/catalogSlice'
import { loadSelectedProducts } from '../../redux/slices/productSlice'
import { formatDateTime } from '../../utils/helpers'
import Pagination from '../../components/common/Pagination'
import PdfPreviewModal from '../../components/generator/PdfPreviewModal'
import { HISTORY_PER_PAGE } from '../../constants'

export default function CatalogHistoryPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { historyPage, historySearch } = useSelector((state) => state.catalog)

  const [previewUrl, setPreviewUrl] = useState(null)
  const [previewTitle, setPreviewTitle] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['catalogs', historyPage, historySearch],
    queryFn: () =>
      catalogService.getCatalogs({ page: historyPage, limit: HISTORY_PER_PAGE, search: historySearch }).then((r) => r.data),
    keepPreviousData: true,
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => catalogService.deleteCatalog(id),
    onSuccess: () => {
      toast.success('Catalog deleted')
      queryClient.invalidateQueries(['catalogs'])
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Delete failed')
    },
  })

  const handleEdit = (catalog) => {
    dispatch(setEditingCatalog(catalog))
    dispatch(loadSelectedProducts(catalog.products || []))
    navigate('/generator')
  }

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this catalog? This action cannot be undone.')) {
      deleteMutation.mutate(id)
    }
  }

  const catalogs = data?.catalogs || []
  const pagination = data?.pagination

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4 sticky top-0 z-10" style={{ backgroundColor: 'var(--card-bg)', borderBottom: '1px solid rgba(184,204,187,0.5)', backdropFilter: 'blur(12px)' }}>
        <div>
          <h1 className="page-title">Catalog History</h1>
          <p className="page-subtitle">View and manage your generated PDF catalogs</p>
        </div>
        
        <div className="relative w-full sm:w-64">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-muted)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            className="input pl-10"
            placeholder="Search catalogs..."
            value={historySearch}
            onChange={(e) => dispatch(setHistorySearch(e.target.value))}
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 rounded-xl skeleton" />
            ))}
          </div>
        ) : catalogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: '#e4ebe5' }}>
              <svg className="w-8 h-8" style={{ color: 'var(--text-muted)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="font-semibold mb-1" style={{ color: '#1e2922' }}>No history found</h3>
            <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>You haven't generated any catalogs yet.</p>
            <button onClick={() => navigate('/products')} className="btn-primary">
              Go to Library
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {catalogs.map((catalog, i) => (
                <motion.div
                  key={catalog._id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2, delay: i * 0.05 }}
                  className="overflow-hidden flex flex-col sm:flex-row transition-all"
                  style={{ backgroundColor: 'var(--card-bg)', border: '1px solid rgba(184,204,187,0.5)', borderRadius: '1rem' }}
                >
                  <div className="p-5 flex-1 flex items-start gap-4">
                    <div className="w-12 h-12 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: 'rgba(31,163,126,0.1)', border: '1px solid rgba(31,163,126,0.2)' }}>
                      <svg className="w-6 h-6" style={{ color: 'var(--primary-teal)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg mb-1" style={{ color: '#1e2922' }}>{catalog.name}</h3>
                      <div className="flex flex-wrap items-center gap-3 text-xs" style={{ color: 'var(--text-muted)' }}>
                        <span className="flex items-center gap-1">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                          {formatDateTime(catalog.createdAt)}
                        </span>
                        <span className="flex items-center gap-1">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16"/></svg>
                          {catalog.pageCount} Pages
                        </span>
                        <span className="flex items-center gap-1">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002 2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/></svg>
                          {catalog.products?.length || 0} Products
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 sm:p-5 flex items-center justify-end gap-2 sm:border-l border-t sm:border-t-0" style={{ backgroundColor: '#f7faf7', borderColor: 'rgba(184,204,187,0.4)' }}>
                    <button 
                      onClick={() => {
                        setPreviewUrl(catalog.pdfUrl)
                        setPreviewTitle(catalog.name)
                      }}
                      className="p-2 rounded-lg transition-colors"
                      style={{ color: 'var(--primary-teal)' }}
                      onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(31,163,126,0.1)'}
                      onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                      title="Preview"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                    </button>
                    
                    <button 
                      onClick={() => handleEdit(catalog)}
                      className="p-2 rounded-lg transition-colors"
                      style={{ color: '#059669' }}
                      onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(5,150,105,0.1)'}
                      onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                      title="Edit"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                    </button>
                    
                    <a 
                      href={`/api/v1/catalog/download/${catalog._id}`}
                      className="p-2 rounded-lg transition-colors"
                      style={{ color: '#2563eb' }}
                      onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(37,99,235,0.1)'}
                      onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                      title="Download"
                      download
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                    </a>
                    
                    <div className="w-px h-6 mx-1" style={{ backgroundColor: 'rgba(184,204,187,0.6)' }} />
                    
                    <button 
                      onClick={() => handleDelete(catalog._id)}
                      disabled={deleteMutation.isLoading}
                      className="p-2 rounded-lg transition-colors disabled:opacity-50"
                      style={{ color: 'var(--danger)' }}
                      onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--danger-light)'}
                      onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                      title="Delete"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Pagination */}
        {pagination && pagination.pages > 1 && (
          <Pagination
            currentPage={historyPage}
            totalPages={pagination.pages}
            onPageChange={(p) => dispatch(setHistoryPage(p))}
          />
        )}
      </div>

      <PdfPreviewModal
        isOpen={!!previewUrl}
        onClose={() => setPreviewUrl(null)}
        pdfUrl={previewUrl}
        title={previewTitle}
      />
    </div>
  )
}
