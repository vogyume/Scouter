import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useDropdown } from '../../components/hooks.js'

// 이름으로 찾아 추가하는 선택창
export default function AddPicker({ label, options, onPick }) {
  const [query, setQuery] = useState('')
  const { open, setOpen, ref, onKeyDown } = useDropdown()
  const list = options.filter(o => o.label.includes(query))
  const pick = (e, value) => {
    if (e.currentTarget.matches(':focus-visible')) ref.current.querySelector('input').focus() // 고른 항목이 목록에서 사라지므로 검색칸으로 초점 이동
    onPick(value)
    setQuery('')
  }
  return (
    <span className="picker" ref={ref} onKeyDown={onKeyDown}>
      {open ? (
        <input
          className="input"
          autoFocus
          aria-label={label}
          placeholder="이름 검색"
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
      ) : (
        <button className="text-link" onClick={() => setOpen(true)}>
          <Plus size={12} />
          {label}
        </button>
      )}
      {open && (
        <div className="dropdown">
          {list.length === 0 && <span className="b2 c-subtle p-8">더 추가할 사람이 없어요</span>}
          {list.map(o => (
            <button key={o.value} className="opt" onClick={e => pick(e, o.value)}>
              {o.label}
            </button>
          ))}
        </div>
      )}
    </span>
  )
}
