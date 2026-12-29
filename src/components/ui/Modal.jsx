import { useRef } from 'react'
import { X } from 'lucide-react'
import { useFocusTrap } from '../hooks.js'
import { IconButton } from './IconButton.jsx'

// Esc·바깥 클릭·X로 닫힌다
export function Modal({ title, onClose, width = 420, children, footer, popovers }) {
  const box = useRef()
  useFocusTrap(box)
  return (
    <div
      className="modal-dim"
      onMouseDown={e => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        className={`modal ${popovers ? 'popovers' : ''}`}
        ref={box}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        style={{ width }}
        onKeyDown={e => {
          if (e.key === 'Escape') onClose()
        }}
      >
        <div className="row gap-8">
          <h2 className="h6 fill">{title}</h2>
          <IconButton label="닫기" onClick={onClose}>
            <X size={18} />
          </IconButton>
        </div>
        {children}
        {footer && <div className="row gap-8 end">{footer}</div>}
      </div>
    </div>
  )
}
