import { X } from 'lucide-react'

export function Chip({ children, onRemove }) {
  return (
    <span className="chip">
      {children}
      {onRemove && (
        <button onClick={onRemove} aria-label="빼기">
          <X size={12} />
        </button>
      )}
    </span>
  )
}
