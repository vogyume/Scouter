import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ChevronDown, Lock, Search, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export function Button({ variant = 'secondary', size = 'md', block, className = '', children, ...p }) {
  return <button className={`btn ${variant} ${size} ${block ? 'block' : ''} ${className}`} {...p}>{children}</button>
}

export function IconButton({ children, label, ...p }) {
  return <button className="icon-btn" aria-label={label} title={label} {...p}>{children}</button>
}

export function BackLink({ to, children }) {
  const nav = useNavigate()
  return <button className="back" onClick={() => (to ? nav(to) : nav(-1))}><ArrowLeft size={16} />{children}</button>
}

export function Badge({ color = 'violet', className = '', children }) {
  return <span className={`badge ${color} ${className}`}>{children}</span>
}

export const resultColor = r => (r?.includes('불합격') ? 'grey' : r === '보류' ? 'yellow' : 'violet') // 합격 보라 · 보류 노랑 · 불합격 회색

export function Switch({ on, onChange, disabled, label }) {
  return <button role="switch" aria-checked={on} aria-label={label} disabled={disabled} className={`switch ${on ? 'on' : ''}`} onClick={() => onChange?.(!on)} />
}

export function Segmented({ options, value, onChange }) {
  return (
    <div className="segmented">
      {options.map(o => <button key={o.value} className={o.value === value ? 'sel' : ''} onClick={() => onChange(o.value)}>{o.label}</button>)}
    </div>
  )
}

export function ChipTabs({ tabs, value, onChange }) {
  return (
    <div className="chip-tabs">
      {tabs.map(t => <button key={t} className={`chip-tab ${t === value ? 'sel' : ''}`} onClick={() => onChange(t)}>{t}</button>)}
    </div>
  )
}

export function UnderTabs({ tabs, value, onChange, locked = [], lockedHint }) {
  return (
    <div className="under-tabs">
      {tabs.map(t => locked.includes(t)
        ? <button key={t} className="locked" disabled title={lockedHint}><Lock size={13} strokeWidth={2.4} />{t}</button>
        : <button key={t} className={t === value ? 'sel' : ''} onClick={() => onChange(t)}>{t}</button>)}
    </div>
  )
}

export function SearchField({ value, onChange, placeholder = '이름으로 검색' }) {
  return (
    <div className="search">
      <Search size={14} />
      <input className="input" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} />
    </div>
  )
}

export function useClickOutside(ref, onOut) {
  useEffect(() => {
    const h = e => { if (ref.current && !ref.current.contains(e.target)) onOut() }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [ref, onOut])
}

// 입력칸 바로 아래 펼쳐지는 선택 드롭다운
export function Select({ value, options, onChange, placeholder = '선택하세요', width, size, disabled, label: aria, renderTop, renderBottom }) {
  const [open, setOpen] = useState(false)
  const ref = useRef()
  useClickOutside(ref, () => setOpen(false))
  const cur = options.find(o => (o.value ?? o) === value)
  const label = cur && value !== '' ? (cur.label ?? cur) : null // 값이 빈 항목(미할당)은 안내 문구로 보여준다
  return (
    <div className={`select ${size || ''}`} ref={ref} style={{ width }}>
      <button type="button" disabled={disabled} aria-label={aria} className={`select-btn ${open ? 'open' : ''}`} onClick={() => setOpen(o => !o)}>
        {label ? <span>{label}</span> : <span className="ph">{placeholder}</span>}
        <ChevronDown size={14} color="var(--text-subtle)" />
      </button>
      {open && (
        <div className="dropdown">
          {renderTop?.(() => setOpen(false))}
          {options.map(o => {
            const v = o.value ?? o
            return <button key={v} className={`opt ${v === value ? 'sel' : ''}`} onClick={() => { onChange(v); setOpen(false) }}>{o.label ?? o}</button>
          })}
          {renderBottom?.(() => setOpen(false))}
        </div>
      )}
    </div>
  )
}

// 가운데 뜨는 창. Esc · 바깥 클릭 · X로 닫는다
export function Modal({ title, onClose, width = 420, children, footer, popovers }) {
  const box = useRef()
  useEffect(() => {
    const back = document.activeElement
    box.current.focus()
    return () => back?.focus?.()
  }, [])
  return (
    <div className="modal-dim" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className={`modal ${popovers ? 'popovers' : ''}`} ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} style={{ width }} onKeyDown={e => { if (e.key === 'Escape') onClose() }}>
        <div className="row gap-8"><span className="h6 fill">{title}</span><IconButton label="닫기" onClick={onClose}><X size={18} /></IconButton></div>
        {children}
        {footer && <div className="row gap-8" style={{ justifyContent: 'flex-end' }}>{footer}</div>}
      </div>
    </div>
  )
}

// 표 머리글 필터
export function HeaderFilter({ label, options, value, onChange }) {
  const [open, setOpen] = useState(false)
  const ref = useRef()
  useClickOutside(ref, () => setOpen(false))
  return (
    <span className="th-filter" ref={ref}>
      <button className="th-filter-btn" onClick={() => setOpen(o => !o)} style={{ color: value ? 'var(--violet-600)' : undefined }}>
        {value || label}<ChevronDown size={20} strokeWidth={1.6} />
      </button>
      {open && (
        <div className="dropdown">
          <button className={`opt ${!value ? 'sel' : ''}`} onClick={() => { onChange(''); setOpen(false) }}>전체</button>
          {options.map(o => <button key={o} className={`opt ${o === value ? 'sel' : ''}`} onClick={() => { onChange(o); setOpen(false) }}>{o}</button>)}
        </div>
      )}
    </span>
  )
}

export function Chip({ children, onRemove }) {
  return <span className="chip">{children}{onRemove && <button onClick={onRemove} aria-label="빼기"><X size={12} /></button>}</span>
}

export function ScoreInput({ value, max, onChange, disabled }) {
  const invalid = value !== '' && value != null && (Number(value) > max || Number(value) < 0)
  return (
    <input className={`score-input ${invalid ? 'invalid' : ''}`} inputMode="numeric" value={value ?? ''} disabled={disabled}
      onChange={e => { const v = e.target.value.replace(/[^0-9]/g, ''); onChange(v === '' ? '' : Number(v)) }} />
  )
}

export function Pager({ page, pages, onChange }) {
  if (pages <= 1) return null
  return (
    <div className="pager">
      <button disabled={page === 1} onClick={() => onChange(page - 1)}>‹</button>
      {Array.from({ length: pages }, (_, i) => i + 1).map(p => <button key={p} className={p === page ? 'sel' : ''} onClick={() => onChange(p)}>{p}</button>)}
      <button disabled={page === pages} onClick={() => onChange(page + 1)}>›</button>
    </div>
  )
}

// 상태 점: 취합본 그대로 — 진행 중은 연보라, 합격은 보라, 불합격은 회색
const DONE = ['합격', '멤버 등록 완료']
const OUT = ['불합격', '인큐베이팅 탈락']
export function StatusDot({ status, plain }) {
  const tone = DONE.includes(status) ? 'done' : OUT.includes(status) ? 'out' : ''
  return <span className="status nowrap">{!plain && <span className={`dot ${tone}`} />}{status}</span>
}

export function AutoTextarea(props) {
  return <textarea className="textarea" {...props} />
}
