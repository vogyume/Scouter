import { ChevronDown } from 'lucide-react'
import { useDropdown } from '../hooks.js'

// 표 머리글 필터
export function HeaderFilter({ label, options, value, onChange }) {
  const { open, setOpen, close, ref, onKeyDown } = useDropdown()
  return (
    <span className="th-filter" ref={ref} onKeyDown={onKeyDown}>
      <button
        className={`th-filter-btn ${value ? 'on' : ''}`}
        aria-expanded={open}
        aria-label={value ? `${label}: ${value}` : label}
        onClick={() => setOpen(o => !o)}
      >
        {value || label}
        <ChevronDown size={20} strokeWidth={1.6} />
      </button>
      {open && (
        <div className="dropdown">
          <button
            className={`opt ${!value ? 'sel' : ''}`}
            aria-current={!value || undefined}
            onClick={() => {
              onChange('')
              close()
            }}
          >
            전체
          </button>
          {options.map(o => (
            <button
              key={o}
              className={`opt ${o === value ? 'sel' : ''}`}
              aria-current={o === value || undefined}
              onClick={() => {
                onChange(o)
                close()
              }}
            >
              {o}
            </button>
          ))}
        </div>
      )}
    </span>
  )
}
