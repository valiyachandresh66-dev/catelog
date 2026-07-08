import { getCdnUrl, getSurfaceLabels, formatSize, getPrimaryCategory } from '../../utils/helpers'

export default function ProductCard({ product, selected, onToggle }) {
  const category = getPrimaryCategory(product)
  const surfaceLabel = product.surface_type?.length > 0 ? getSurfaceLabels(product.surface_type) : null
  const sizeLabel = category ? formatSize(category) : null

  return (
    <div
      onClick={onToggle}
      style={{
        backgroundColor: 'var(--card-bg)',
        border: selected
          ? '2px solid var(--primary-teal)'
          : '1.5px solid rgba(184,204,187,0.6)',
        boxShadow: selected ? '0 0 0 3px rgba(31,163,126,0.12)' : undefined,
        borderRadius: '1rem',
        overflow: 'hidden',
        cursor: 'pointer',
        transition: 'all 0.2s',
        display: 'flex',
        flexDirection: 'column',
      }}
      onMouseEnter={e => { if (!selected) e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.08)'; }}
      onMouseLeave={e => { if (!selected) e.currentTarget.style.boxShadow = 'none'; }}
      className="group relative"
    >
      <div className="absolute top-2.5 right-2.5 z-10">
        <div
          style={{
            width: 24, height: 24,
            borderRadius: '50%',
            border: selected ? '2px solid var(--primary-teal)' : '2px solid rgba(148,168,154,0.7)',
            backgroundColor: selected ? 'var(--primary-teal)' : 'rgba(255,255,255,0.85)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.2s',
            transform: selected ? 'scale(1.1)' : 'scale(1)',
            backdropFilter: 'blur(4px)',
          }}
        >
          <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        </div>
      </div>

      {selected && (
        <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(31,163,126,0.04)', zIndex: 0, pointerEvents: 'none', borderRadius: '1rem' }} />
      )}

      <div className="aspect-square overflow-hidden relative" style={{ backgroundColor: '#e4ebe5' }}>
        <img
          src={getCdnUrl(product.full_path || product.images?.[0])}
          alt={product.name}
          className={`w-full h-full object-cover transition-transform duration-500 ${selected ? 'scale-105' : 'group-hover:scale-105'}`}
          loading="lazy"
          onError={(e) => { e.target.src = 'https://placehold.co/400x400/e4ebe5/64748b?text=No+Image' }}
        />
        <div className="absolute inset-x-0 bottom-0 h-14" style={{ background: 'linear-gradient(to top, rgba(238,242,239,0.85), transparent)' }} />
        {surfaceLabel && (
          <div className="absolute bottom-2 left-2">
            <span style={{ fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 9999, backgroundColor: 'var(--primary-teal)', color: '#fff' }}>
              {surfaceLabel}
            </span>
          </div>
        )}
      </div>

      <div className="p-3 flex flex-col gap-1.5 flex-1">
        <h3
          className="font-semibold text-sm leading-tight line-clamp-2 transition-colors"
          style={{ color: selected ? 'var(--primary-teal)' : '#1e2922' }}
        >
          {product.name}
        </h3>
        <div className="flex items-center justify-between mt-auto pt-1">
          {product.sku && (
            <span style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'monospace', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {product.sku}
            </span>
          )}
          {sizeLabel && (
            <span style={{ fontSize: 10, color: 'var(--text-muted)', backgroundColor: '#e4ebe5', padding: '2px 6px', borderRadius: 4, border: '1px solid rgba(184,204,187,0.6)', marginLeft: 'auto' }}>
              {sizeLabel}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
