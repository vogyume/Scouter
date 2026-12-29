import { useEffect, useRef, useState } from 'react'
import { Clock } from 'lucide-react'
import { useClickOutside } from './hooks.js'
import { Button } from './ui/index.js'

const pad = n => String(n).padStart(2, '0')
const isValid = (v, max) => /^\d{1,2}$/.test(v) && Number(v) <= max

function Column({ label, count, value, onChange }) {
  const list = useRef()
  useEffect(() => {
    // 선택한 값을 목록 가운데로
    const el = list.current?.querySelector('.sel')
    if (el) list.current.scrollTop = el.offsetTop - (list.current.clientHeight - el.offsetHeight) / 2
  }, [value])
  const valid = isValid(value, count - 1)
  return (
    <div className="col gap-6 fill">
      <label className="cap c-subtle col gap-6">
        {label}
        <input
          className={`input lg time-num ${value !== '' && !valid ? 'invalid' : ''}`}
          inputMode="numeric"
          maxLength={2}
          placeholder="--"
          value={value}
          onChange={e => onChange(e.target.value.replace(/\D/g, ''))}
          onBlur={() => valid && onChange(pad(value))}
        />
      </label>
      <div className="time-list" ref={list}>
        {Array.from({ length: count }, (_, n) => (
          <button
            type="button"
            key={n}
            tabIndex={-1}
            className={valid && Number(value) === n ? 'sel' : ''}
            onClick={() => onChange(pad(n))}
          >
            {pad(n)}
          </button>
        ))}
      </div>
    </div>
  )
}

// 24시간제 시간 선택. [확인]을 눌러야 반영된다
export default function TimePicker({ value, onChange, label }) {
  const [draft, setDraft] = useState(null) // 열려 있을 때만 [시, 분]
  const ref = useRef()
  useClickOutside(ref, () => setDraft(null))
  const valid = draft && isValid(draft[0], 23) && isValid(draft[1], 59)
  const close = () => {
    if (ref.current.querySelector(':focus-visible')) ref.current.querySelector('.select-btn').focus()
    setDraft(null)
  }
  const confirm = () => {
    onChange(`${pad(draft[0])}:${pad(draft[1])}`)
    close()
  }
  return (
    <div
      className="select"
      ref={ref}
      onKeyDown={e => {
        if (e.key === 'Escape' && draft) {
          e.stopPropagation()
          close()
        }
        if (e.key === 'Enter' && valid && e.target.tagName === 'INPUT') {
          e.preventDefault()
          confirm()
        }
      }}
    >
      <button
        type="button"
        aria-expanded={!!draft}
        aria-label={label && `${label}: ${value || '시:분'}`}
        className={`select-btn ${draft ? 'open' : ''}`}
        onClick={() => setDraft(d => (d ? null : value ? value.split(':') : ['', '']))}
      >
        {value ? <span>{value}</span> : <span className="ph">시:분</span>}
        <Clock size={14} color="var(--text-subtle)" />
      </button>
      {draft && (
        <div className="time-pop">
          <div className="row b2">
            <span className="sb fill">시간 선택</span>
            <span className="cap c-subtle">24시간제</span>
          </div>
          <div className="row gap-8 items-start">
            <Column label="시" count={24} value={draft[0]} onChange={v => setDraft(d => [v, d[1]])} />
            <Column label="분" count={60} value={draft[1]} onChange={v => setDraft(d => [d[0], v])} />
          </div>
          <div className="row gap-8 end">
            <Button size="sm" onClick={() => setDraft(['', ''])}>
              초기화
            </Button>
            <Button size="sm" variant="primary" disabled={!valid} onClick={confirm}>
              확인
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
