export function Pager({ page, pages, onChange }) {
  if (pages <= 1) return null
  return (
    <div className="pager">
      <button aria-label="이전 쪽" disabled={page === 1} onClick={() => onChange(page - 1)}>
        ‹
      </button>
      {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
        <button
          key={p}
          className={p === page ? 'sel' : ''}
          aria-current={p === page ? 'page' : undefined}
          onClick={() => onChange(p)}
        >
          {p}
        </button>
      ))}
      <button aria-label="다음 쪽" disabled={page === pages} onClick={() => onChange(page + 1)}>
        ›
      </button>
    </div>
  )
}
