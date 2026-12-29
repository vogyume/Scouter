import { ChevronDown } from 'lucide-react'
import { useDropdown } from '../hooks.js'

export function Select({
  value,
  options,
  onChange,
  placeholder = '선택하세요',
  width,
  size,
  disabled,
  label: aria,
  renderTop,
  renderBottom,
}) {
  const { open, setOpen, close, ref, onKeyDown } = useDropdown()
  const cur = options.find(o => (o.value ?? o) === value)
  const label = cur && value !== '' ? (cur.label ?? cur) : null // 빈 값(미할당)은 placeholder로 표시
  return (
    <div className={`select ${size || ''}`} ref={ref} style={{ width }} onKeyDown={onKeyDown}>
      <button
        type="button"
        disabled={disabled}
        aria-expanded={open}
        aria-label={aria && `${aria}: ${label ?? placeholder}`}
        className={`select-btn ${open ? 'open' : ''}`}
        onClick={() => setOpen(o => !o)}
      >
        {label ? <span>{label}</span> : <span className="ph">{placeholder}</span>}
        <ChevronDown size={14} color="var(--text-subtle)" />
      </button>
      {open && (
        <div className="dropdown">
          {renderTop?.(close)}
          {options.map(o => {
            const v = o.value ?? o
            return (
              <button
                key={v}
                className={`opt ${v === value ? 'sel' : ''}`}
                aria-current={v === value || undefined}
                onClick={() => {
                  onChange(v)
                  close()
                }}
              >
                {o.label ?? o}
              </button>
            )
          })}
          {renderBottom?.(close)}
        </div>
      )}
    </div>
  )
}
