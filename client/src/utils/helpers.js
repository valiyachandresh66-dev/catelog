import { CDN_BASE_URL, SURFACE_TYPES } from '../constants'

/**
 * Construct full CDN image URL from relative path
 */
export function getCdnUrl(path) {
  if (!path) return '/placeholder.png'
  if (path.startsWith('http')) return path
  return `${CDN_BASE_URL}${path}`
}

/**
 * Get surface type label(s) for a product
 */
export function getSurfaceLabels(surfaceTypes = []) {
  return surfaceTypes.map((s) => SURFACE_TYPES[s] || s).join(', ')
}

/**
 * Get primary category info from product
 */
export function getPrimaryCategory(product) {
  return product?.category?.[0] || null
}

/**
 * Format size string from category
 */
export function formatSize(category) {
  if (!category) return '-'
  return `${category.size_width} × ${category.size_height} mm`
}

/**
 * Format date to readable string
 */
export function formatDate(dateString) {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

/**
 * Format datetime
 */
export function formatDateTime(dateString) {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/**
 * Debounce utility
 */
export function debounce(fn, delay = 300) {
  let timer
  return (...args) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}

/**
 * Trigger browser file download from blob
 */
export function triggerDownload(blob, filename) {
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  window.URL.revokeObjectURL(url)
  document.body.removeChild(a)
}

/**
 * Truncate text
 */
export function truncate(text, maxLength = 40) {
  if (!text) return ''
  return text.length > maxLength ? text.substring(0, maxLength) + '...' : text
}
