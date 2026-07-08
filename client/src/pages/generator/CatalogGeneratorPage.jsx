import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'

import { presetService, catalogService } from '../../services/endpoints'
import { selectPreset, loadSelectedPresets } from '../../redux/slices/presetSlice'
import { reorderProducts, removeSelectedProduct, loadSelectedProducts } from '../../redux/slices/productSlice'
import { setGenerating, setGeneratedPdf, clearEditingCatalog } from '../../redux/slices/catalogSlice'

import PresetSelector from '../../components/generator/PresetSelector'
import DraggableProductList from '../../components/generator/DraggableProductList'
import PdfPreviewModal from '../../components/generator/PdfPreviewModal'

export default function CatalogGeneratorPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const { selectedProducts } = useSelector((state) => state.products)
  const { selectedPresets } = useSelector((state) => state.presets)
  const { editingCatalog, generating, generatedPdfUrl } = useSelector((state) => state.catalog)

  const [catalogName, setCatalogName] = useState('')
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)

  const { data: presetsRes, isLoading: loadingPresets } = useQuery({
    queryKey: ['presets'],
    queryFn: () => presetService.getPresets().then((r) => r.data),
  })

  useEffect(() => {
    if (editingCatalog) {
      setCatalogName(editingCatalog.name)
      if (editingCatalog.selectedPresets) dispatch(loadSelectedPresets(editingCatalog.selectedPresets))
      if (editingCatalog.products) dispatch(loadSelectedProducts(editingCatalog.products))
    } else if (!catalogName) {
      setCatalogName(`Catalog ${new Date().toLocaleDateString()}`)
    }
  }, [editingCatalog, dispatch])

  useEffect(() => { return () => { dispatch(clearEditingCatalog()) } }, [dispatch])

  const handleGenerate = async () => {
    if (!catalogName.trim()) return toast.error('Please enter a catalog name')
    if (selectedProducts.length === 0) return toast.error('Please select at least one product')

    dispatch(setGenerating(true))
    const payload = {
      name: catalogName,
      products: selectedProducts.map((p, i) => ({ ...p, order: i })),
      selectedPresets,
    }

    try {
      let res
      if (editingCatalog) {
        res = await catalogService.updateCatalog(editingCatalog._id, payload)
        toast.success('Catalog updated successfully!')
      } else {
        res = await catalogService.generateCatalog(payload)
        toast.success('Catalog generated successfully!')
      }
      dispatch(setGeneratedPdf({ pdfUrl: res.data.pdfUrl, pageCount: res.data.pageCount }))
      setIsPreviewOpen(true)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate catalog')
    } finally {
      dispatch(setGenerating(false))
    }
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div
        className="px-6 py-4 flex items-center justify-between z-10 shrink-0"
        style={{ backgroundColor: 'var(--card-bg)', borderBottom: '1px solid rgba(184,204,187,0.5)', backdropFilter: 'blur(12px)' }}
      >
        <div>
          <h1 className="page-title">{editingCatalog ? 'Edit Catalog' : 'Catalog Generator'}</h1>
          <p className="page-subtitle">
            {selectedProducts.length > 0
              ? `${selectedProducts.length} product${selectedProducts.length > 1 ? 's' : ''} selected`
              : 'Configure layout and generate PDF'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {generatedPdfUrl && (
            <button onClick={() => setIsPreviewOpen(true)} className="btn-secondary">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
              Preview PDF
            </button>
          )}
          <motion.button
            onClick={handleGenerate}
            disabled={generating || selectedProducts.length === 0}
            className="btn-primary"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {generating ? (
              <>
                <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                {editingCatalog ? 'Update & Generate' : 'Generate PDF'}
                {selectedProducts.length > 0 && (
                  <span style={{ backgroundColor: 'rgba(255,255,255,0.25)', color: '#fff', fontSize: 11, padding: '1px 7px', borderRadius: 6, fontWeight: 700 }}>
                    {selectedProducts.length}
                  </span>
                )}
              </>
            )}
          </motion.button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">
        <div className="w-full lg:w-[35%] h-full flex flex-col" style={{ borderRight: '1px solid rgba(184,204,187,0.5)', backgroundColor: 'var(--card-bg)' }}>
          <div className="p-5 shrink-0" style={{ borderBottom: '1px solid rgba(184,204,187,0.4)' }}>
            <label className="block text-sm font-medium mb-2" style={{ color: '#334039' }}>Catalog Name</label>
            <input
              type="text"
              style={{
                width: '100%', padding: '0.75rem 1rem', borderRadius: '0.75rem',
                border: '1px solid rgba(184,204,187,0.7)', backgroundColor: 'var(--bg-color)',
                color: '#1e2922', fontSize: '1rem', fontWeight: 600, outline: 'none',
              }}
              value={catalogName}
              onChange={(e) => setCatalogName(e.target.value)}
              placeholder="E.g. Summer Collection 2024"
              onFocus={e => { e.target.style.borderColor = 'var(--primary-teal)'; e.target.style.boxShadow = '0 0 0 3px rgba(31,163,126,0.12)'; }}
              onBlur={e => { e.target.style.borderColor = 'rgba(184,204,187,0.7)'; e.target.style.boxShadow = 'none'; }}
            />
          </div>

          <div className="p-5 overflow-y-auto flex-1">
            <h3 className="font-semibold mb-4 flex items-center gap-2" style={{ color: '#1e2922' }}>
              <svg className="w-5 h-5" style={{ color: 'var(--primary-teal)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z"/></svg>
              Page Presets
            </h3>
            {loadingPresets ? (
              <div className="space-y-3">
                {[1, 2, 3, 4].map(i => <div key={i} className="h-16 rounded-xl skeleton" />)}
              </div>
            ) : (
              <PresetSelector
                presetsData={presetsRes?.presets}
                selectedPresets={selectedPresets}
                onSelectPreset={(category, preset) => dispatch(selectPreset({ category, preset }))}
              />
            )}
          </div>
        </div>

        <div className="w-full lg:w-[65%] h-full flex flex-col" style={{ backgroundColor: 'var(--bg-color)' }}>
          <div className="p-5 shrink-0 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(184,204,187,0.4)', backgroundColor: 'var(--card-bg)' }}>
            <h3 className="font-semibold flex items-center gap-2" style={{ color: '#1e2922' }}>
              <svg className="w-5 h-5" style={{ color: 'var(--primary-teal)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002 2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/></svg>
              Selected Products ({selectedProducts.length})
            </h3>
            <span className="text-sm" style={{ color: 'var(--text-muted)' }}>Drag to reorder</span>
          </div>

          <div className="p-5 overflow-y-auto flex-1">
            <DraggableProductList
              products={selectedProducts}
              onReorder={(newOrder) => dispatch(reorderProducts(newOrder))}
              onRemove={(id) => dispatch(removeSelectedProduct(id))}
            />
          </div>
        </div>
      </div>

      <PdfPreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        pdfUrl={generatedPdfUrl}
        title={catalogName}
      />
    </div>
  )
}
