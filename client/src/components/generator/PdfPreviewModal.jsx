import { useState } from 'react'
import { Document, Page, pdfjs } from 'react-pdf'
import 'react-pdf/dist/esm/Page/AnnotationLayer.css'
import 'react-pdf/dist/esm/Page/TextLayer.css'
import { motion, AnimatePresence } from 'framer-motion'
import { triggerDownload } from '../../utils/helpers'
import axios from 'axios'

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`

export default function PdfPreviewModal({ isOpen, onClose, pdfUrl, title }) {
  const [numPages, setNumPages] = useState(null)
  const [pageNumber, setPageNumber] = useState(1)
  const [scale, setScale] = useState(1.0)
  const [downloading, setDownloading] = useState(false)

  const onDocumentLoadSuccess = ({ numPages }) => {
    setNumPages(numPages)
    setPageNumber(1)
  }

  const handleDownload = async () => {
    if (!pdfUrl) return
    setDownloading(true)
    try {
      const response = await axios.get(pdfUrl, { responseType: 'blob' })
      triggerDownload(response.data, `${title || 'catalog'}.pdf`)
    } catch (error) {
      console.error('Download failed', error)
    } finally {
      setDownloading(false)
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 backdrop-blur-sm z-50 flex items-center justify-center p-4 sm:p-6"
            style={{ backgroundColor: 'rgba(30,41,34,0.75)' }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-5xl h-[90vh] rounded-2xl flex flex-col overflow-hidden shadow-2xl"
              style={{ backgroundColor: 'var(--card-bg)', border: '1px solid rgba(184,204,187,0.5)' }}
            >
              <div
                className="flex items-center justify-between p-4"
                style={{ borderBottom: '1px solid rgba(184,204,187,0.5)', backgroundColor: '#f7faf7' }}
              >
                <h3 className="font-display font-semibold text-lg flex items-center gap-2" style={{ color: '#1e2922' }}>
                  <svg className="w-5 h-5" style={{ color: 'var(--danger)' }} fill="currentColor" viewBox="0 0 24 24">
                    <path d="M11.362 2c4.156 0 2.638 6 2.638 6s6-1.65 6 2.457v11.543h-16v-20h7.362zm.827-2h-10.189v24h20v-14.386c0-2.391-6.648-9.614-9.811-9.614zm4.811 13h-2.628v3.686h.907v-1.472h1.49v-.732h-1.49v-.698h1.721v-.784zm-4.9 0h-1.599v3.686h1.599c.537 0 .961-.181 1.262-.535.555-.658.587-2.034-.062-2.692-.298-.3-.712-.459-1.2-.459zm-.692.783h.496c.473 0 .802.173.915.299.25.283.211 1.227 0 1.55-.154.213-.437.271-.915.271h-.496v-2.12zm-3.152-.783h-2.256v3.686h.907v-1.277h1.006c.551 0 1.054-.251 1.258-.813.123-.339.117-1.127-.087-1.396-.24-.316-.549-.4-.828-.4zm-.304 1.637h-.846v-.855h.828c.453 0 .549.324.549.467 0 .227-.145.388-.531.388z"/>
                  </svg>
                  {title || 'PDF Preview'}
                </h3>
                <div className="flex items-center gap-2">
                  <div
                    className="flex items-center rounded-lg p-1 mr-2"
                    style={{ backgroundColor: '#e4ebe5', border: '1px solid rgba(184,204,187,0.6)' }}
                  >
                    <button
                      onClick={() => setScale((s) => Math.max(0.5, s - 0.25))}
                      className="p-1 rounded transition-colors"
                      style={{ color: 'var(--text-muted)' }}
                      onMouseEnter={e => e.currentTarget.style.color = '#1e2922'}
                      onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4"/></svg>
                    </button>
                    <span className="text-xs font-mono w-12 text-center" style={{ color: 'var(--text-muted)' }}>{(scale * 100).toFixed(0)}%</span>
                    <button
                      onClick={() => setScale((s) => Math.min(2.5, s + 0.25))}
                      className="p-1 rounded transition-colors"
                      style={{ color: 'var(--text-muted)' }}
                      onMouseEnter={e => e.currentTarget.style.color = '#1e2922'}
                      onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/></svg>
                    </button>
                  </div>

                  <button onClick={handleDownload} disabled={downloading} className="btn-secondary py-1.5 px-3">
                    {downloading ? 'Downloading...' : 'Download'}
                  </button>
                  <button
                    onClick={onClose}
                    className="p-2 rounded-lg transition-colors"
                    style={{ color: 'var(--text-muted)' }}
                    onMouseEnter={e => { e.currentTarget.style.color = '#1e2922'; e.currentTarget.style.backgroundColor = '#e4ebe5'; }}
                    onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.backgroundColor = 'transparent'; }}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-auto p-4 sm:p-8 flex justify-center" style={{ backgroundColor: 'var(--bg-color)' }}>
                <Document
                  file={pdfUrl}
                  onLoadSuccess={onDocumentLoadSuccess}
                  loading={<div className="animate-pulse mt-20" style={{ color: 'var(--text-muted)' }}>Loading PDF document...</div>}
                  error={<div className="mt-20" style={{ color: 'var(--danger)' }}>Failed to load PDF file.</div>}
                  className="pdf-document drop-shadow-2xl"
                >
                  <Page
                    pageNumber={pageNumber}
                    scale={scale}
                    renderTextLayer={false}
                    renderAnnotationLayer={false}
                    className="rounded-sm overflow-hidden"
                    style={{ border: '1px solid rgba(184,204,187,0.4)' }}
                  />
                </Document>
              </div>

              {numPages && (
                <div
                  className="p-4 flex items-center justify-center gap-4"
                  style={{ borderTop: '1px solid rgba(184,204,187,0.4)', backgroundColor: '#f7faf7' }}
                >
                  <button
                    onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
                    disabled={pageNumber <= 1}
                    className="p-2 rounded transition-colors disabled:opacity-40"
                    style={{ backgroundColor: '#e4ebe5', color: '#334039' }}
                    onMouseEnter={e => e.currentTarget.style.backgroundColor = '#d5e0d7'}
                    onMouseLeave={e => e.currentTarget.style.backgroundColor = '#e4ebe5'}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/></svg>
                  </button>
                  <span className="text-sm font-medium" style={{ color: '#334039' }}>
                    Page {pageNumber} of {numPages}
                  </span>
                  <button
                    onClick={() => setPageNumber((p) => Math.min(numPages, p + 1))}
                    disabled={pageNumber >= numPages}
                    className="p-2 rounded transition-colors disabled:opacity-40"
                    style={{ backgroundColor: '#e4ebe5', color: '#334039' }}
                    onMouseEnter={e => e.currentTarget.style.backgroundColor = '#d5e0d7'}
                    onMouseLeave={e => e.currentTarget.style.backgroundColor = '#e4ebe5'}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/></svg>
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
