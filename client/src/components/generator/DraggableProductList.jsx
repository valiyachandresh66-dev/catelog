import {
  DndContext, closestCenter, KeyboardSensor,
  PointerSensor, useSensor, useSensors,
} from '@dnd-kit/core'
import {
  arrayMove, SortableContext, sortableKeyboardCoordinates,
  verticalListSortingStrategy, useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { getCdnUrl, formatSize, getPrimaryCategory } from '../../utils/helpers'
import { motion, AnimatePresence } from 'framer-motion'

function SortableProductItem({ product, onRemove }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: product.id })
  const style = { transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 10 : 1 }
  const category = getPrimaryCategory(product)

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        display: 'flex', alignItems: 'center', gap: '1rem',
        padding: '0.75rem', borderRadius: '0.75rem',
        backgroundColor: isDragging ? '#f5f9f5' : 'var(--card-bg)',
        border: isDragging ? '1.5px solid var(--primary-teal)' : '1.5px solid rgba(184,204,187,0.5)',
        boxShadow: isDragging ? '0 8px 24px rgba(31,163,126,0.15)' : 'none',
        transform: isDragging ? `${CSS.Transform.toString(transform)} scale(1.02)` : CSS.Transform.toString(transform),
        transition,
        position: 'relative',
      }}
      className="group"
    >
      <div
        {...attributes}
        {...listeners}
        style={{ padding: '0.5rem', cursor: 'grab', color: '#b8ccbb' }}
        onMouseEnter={e => e.currentTarget.style.color = 'var(--text-muted)'}
        onMouseLeave={e => e.currentTarget.style.color = '#b8ccbb'}
        className="active:cursor-grabbing"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
        </svg>
      </div>

      <div style={{ width: 64, height: 64, borderRadius: '0.5rem', overflow: 'hidden', flexShrink: 0, border: '1px solid rgba(184,204,187,0.5)', backgroundColor: '#e4ebe5' }}>
        <img
          src={getCdnUrl(product.full_path || product.images?.[0])}
          alt={product.name}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="flex-1 min-w-0">
        <h4 className="font-semibold text-sm truncate" style={{ color: '#1e2922' }}>{product.name}</h4>
        <div className="flex items-center gap-2 mt-1">
          {product.sku && (
            <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace', textTransform: 'uppercase' }}>{product.sku}</span>
          )}
          {category && (
            <>
              <span style={{ color: '#b8ccbb', fontSize: 12 }}>•</span>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{formatSize(category)}</span>
            </>
          )}
        </div>
      </div>

      <button
        onClick={() => onRemove(product.id)}
        className="p-2 rounded-lg transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
        style={{ color: 'var(--text-muted)' }}
        onMouseEnter={e => { e.currentTarget.style.color = 'var(--danger)'; e.currentTarget.style.backgroundColor = 'var(--danger-light)'; }}
        onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.backgroundColor = 'transparent'; }}
        title="Remove"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  )
}

export default function DraggableProductList({ products, onReorder, onRemove }) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const handleDragEnd = (event) => {
    const { active, over } = event
    if (active.id !== over.id) {
      const oldIndex = products.findIndex((p) => p.id === active.id)
      const newIndex = products.findIndex((p) => p.id === over.id)
      onReorder(arrayMove(products, oldIndex, newIndex))
    }
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center rounded-xl" style={{ border: '1.5px dashed rgba(184,204,187,0.7)', backgroundColor: 'rgba(238,242,239,0.5)' }}>
        <div className="w-12 h-12 rounded-full flex items-center justify-center mb-3" style={{ backgroundColor: '#e4ebe5' }}>
          <svg className="w-6 h-6" style={{ color: 'var(--text-muted)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
          </svg>
        </div>
        <p className="font-medium text-sm" style={{ color: '#334039' }}>No products selected</p>
        <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>Go to Product Library to add items.</p>
      </div>
    )
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={products.map((p) => p.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-2">
          <AnimatePresence mode="popLayout">
            {products.map((product) => (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
              >
                <SortableProductItem product={product} onRemove={onRemove} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </SortableContext>
    </DndContext>
  )
}
