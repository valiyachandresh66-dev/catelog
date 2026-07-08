export default function Pagination({ currentPage, totalPages, onPageChange }) {
  const getPageNumbers = () => {
    const delta = 2
    const range = []
    const rangeWithDots = []
    let l

    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= currentPage - delta && i <= currentPage + delta)) {
        range.push(i)
      }
    }

    range.forEach((i) => {
      if (l) {
        if (i - l === 2) rangeWithDots.push(l + 1)
        else if (i - l !== 1) rangeWithDots.push('...')
      }
      rangeWithDots.push(i)
      l = i
    })

    return rangeWithDots
  }

  if (totalPages <= 1) return null

  const btnBase = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    borderRadius: '0.5rem', fontSize: '0.875rem', fontWeight: 500,
    transition: 'all 0.15s', cursor: 'pointer', border: 'none',
  }

  return (
    <div className="flex items-center justify-center gap-1.5 py-8 mt-4" style={{ borderTop: '1px solid rgba(184,204,187,0.4)' }}>
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        style={{ ...btnBase, padding: '0.5rem', color: currentPage === 1 ? '#b8ccbb' : 'var(--text-muted)', backgroundColor: 'transparent', cursor: currentPage === 1 ? 'not-allowed' : 'pointer' }}
        onMouseEnter={e => { if (currentPage !== 1) { e.currentTarget.style.backgroundColor = '#e4ebe5'; e.currentTarget.style.color = '#1e2922'; } }}
        onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = currentPage === 1 ? '#b8ccbb' : 'var(--text-muted)'; }}
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      {getPageNumbers().map((page, index) => (
        <button
          key={index}
          onClick={() => typeof page === 'number' && onPageChange(page)}
          disabled={typeof page !== 'number'}
          style={{
            ...btnBase,
            minWidth: 40, height: 40, padding: '0 0.5rem',
            backgroundColor: page === currentPage ? 'var(--primary-teal)' : 'transparent',
            color: page === currentPage ? '#fff' : typeof page === 'number' ? 'var(--text-muted)' : '#b8ccbb',
            cursor: typeof page !== 'number' ? 'default' : 'pointer',
            fontWeight: page === currentPage ? 600 : 500,
            boxShadow: page === currentPage ? '0 2px 8px rgba(31,163,126,0.3)' : 'none',
          }}
          onMouseEnter={e => { if (typeof page === 'number' && page !== currentPage) { e.currentTarget.style.backgroundColor = '#e4ebe5'; e.currentTarget.style.color = '#1e2922'; } }}
          onMouseLeave={e => { if (typeof page === 'number' && page !== currentPage) { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = 'var(--text-muted)'; } }}
        >
          {page}
        </button>
      ))}

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        style={{ ...btnBase, padding: '0.5rem', color: currentPage === totalPages ? '#b8ccbb' : 'var(--text-muted)', backgroundColor: 'transparent', cursor: currentPage === totalPages ? 'not-allowed' : 'pointer' }}
        onMouseEnter={e => { if (currentPage !== totalPages) { e.currentTarget.style.backgroundColor = '#e4ebe5'; e.currentTarget.style.color = '#1e2922'; } }}
        onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = currentPage === totalPages ? '#b8ccbb' : 'var(--text-muted)'; }}
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  )
}
