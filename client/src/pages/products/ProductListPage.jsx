import { useQuery } from '@tanstack/react-query'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useCallback, useState } from 'react'
import { productService, categoryService } from '../../services/endpoints'
import {
  toggleProduct, selectAllProducts, clearSelectedProducts,
  setSearchQuery, setSurfaceFilter, setCategoryFilter, setCurrentPage,
} from '../../redux/slices/productSlice'
import ProductCard from '../../components/products/ProductCard'
import ProductCardSkeleton from '../../components/products/ProductCardSkeleton'
import Pagination from '../../components/common/Pagination'
import { PRODUCTS_PER_PAGE } from '../../constants'
import { debounce } from '../../utils/helpers'

export default function ProductListPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { selectedProducts, searchQuery, surfaceFilter, categoryFilter, currentPage } = useSelector((state) => state.products)
  const [localSearch, setLocalSearch] = useState(searchQuery)

  const debouncedSearch = useCallback(debounce((value) => dispatch(setSearchQuery(value)), 400), [dispatch])

  const handleSearchChange = (e) => {
    setLocalSearch(e.target.value)
    debouncedSearch(e.target.value)
  }

  const { data, isLoading, isError } = useQuery({
    queryKey: ['products', currentPage, searchQuery, surfaceFilter, categoryFilter],
    queryFn: () => productService.getProducts({ page: currentPage, limit: PRODUCTS_PER_PAGE, search: searchQuery, surface: surfaceFilter, category: categoryFilter }).then((r) => r.data),
    keepPreviousData: true,
  })

  const { data: categoryData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoryService.getCategories().then((r) => r.data),
  })

  const products = data?.products || []
  const categories = categoryData?.categories || []
  const pagination = data?.pagination
  const isSelected = (product) => selectedProducts.some((p) => p.id === product.id)
  const allVisibleSelected = products.length > 0 && products.every((p) => isSelected(p))

  const handleSelectAll = () => {
    if (allVisibleSelected) products.forEach((p) => dispatch(toggleProduct(p)))
    else dispatch(selectAllProducts(products))
  }

  const inputStyle = {
    width: '100%', padding: '0.625rem 1rem', borderRadius: '0.75rem',
    border: '1px solid rgba(184,204,187,0.7)', backgroundColor: 'var(--card-bg)',
    color: '#1e2922', fontSize: '0.875rem', outline: 'none', appearance: 'none',
  }

  return (
    <div className="flex flex-col h-full">
      <div
        className="px-6 pt-6 pb-4 shrink-0 sticky top-0 z-10"
        style={{ backgroundColor: 'var(--card-bg)', borderBottom: '1px solid rgba(184,204,187,0.5)', backdropFilter: 'blur(12px)' }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div className="page-header mb-0">
            <h1 className="page-title flex items-center gap-2">
              Product Library
              {selectedProducts.length > 0 && (
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--primary-teal)', backgroundColor: 'rgba(31,163,126,0.1)', border: '1px solid rgba(31,163,126,0.25)', padding: '2px 10px', borderRadius: 9999 }}>
                  {selectedProducts.length} selected
                </span>
              )}
            </h1>
            <p className="page-subtitle">Select products to include in your catalog</p>
          </div>

          <motion.button
            id="generate-catalog-btn"
            onClick={() => navigate('/generator')}
            disabled={selectedProducts.length === 0}
            className="btn-primary shrink-0"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Generate Catalog
            {selectedProducts.length > 0 && (
              <span style={{ backgroundColor: 'rgba(255,255,255,0.25)', color: '#fff', fontSize: 11, padding: '1px 7px', borderRadius: 6, fontWeight: 700 }}>
                {selectedProducts.length}
              </span>
            )}
          </motion.button>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-muted)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              id="product-search"
              type="text"
              style={{ ...inputStyle, paddingLeft: '2.5rem' }}
              placeholder="Search products by name..."
              value={localSearch}
              onChange={handleSearchChange}
            />
          </div>

          <select
            id="surface-filter"
            style={{ ...inputStyle, width: 'auto', minWidth: 140 }}
            value={surfaceFilter}
            onChange={(e) => dispatch(setSurfaceFilter(e.target.value))}
          >
            <option value="">All Surfaces</option>
            <option value="0">Glossy</option>
            <option value="1">Matt</option>
          </select>

          <select
            id="category-filter"
            style={{ ...inputStyle, width: 'auto', minWidth: 160 }}
            value={categoryFilter}
            onChange={(e) => dispatch(setCategoryFilter(e.target.value))}
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.name}>{cat.name}</option>
            ))}
          </select>

          <button
            id="select-all-btn"
            onClick={handleSelectAll}
            disabled={products.length === 0}
            className="btn-secondary shrink-0"
          >
            {allVisibleSelected ? 'Deselect All' : 'Select All'}
          </button>

          {selectedProducts.length > 0 && (
            <button
              id="clear-selection-btn"
              onClick={() => dispatch(clearSelectedProducts())}
              className="btn-ghost shrink-0"
              style={{ color: 'var(--danger)' }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--danger-light)'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {isError && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: 'var(--danger-light)' }}>
              <svg className="w-8 h-8" style={{ color: 'var(--danger)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="font-semibold mb-1" style={{ color: '#1e2922' }}>Failed to load products</h3>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Please check your connection and try again</p>
          </div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: PRODUCTS_PER_PAGE }).map((_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: '#e4ebe5' }}>
              <svg className="w-8 h-8" style={{ color: 'var(--text-muted)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
            </div>
            <h3 className="font-semibold mb-1" style={{ color: '#1e2922' }}>No products found</h3>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Try adjusting your search or filters</p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            <motion.div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4" layout>
              {products.map((product, i) => (
                <motion.div
                  key={product._id || product.id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2, delay: i * 0.03 }}
                >
                  <ProductCard product={product} selected={isSelected(product)} onToggle={() => dispatch(toggleProduct(product))} />
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        )}

        {pagination && pagination.pages > 1 && (
          <Pagination currentPage={currentPage} totalPages={pagination.pages} onPageChange={(p) => dispatch(setCurrentPage(p))} />
        )}
      </div>
    </div>
  )
}
