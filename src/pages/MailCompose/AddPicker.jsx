import { useRef, useState } from 'react'
import { Plus } from 'lucide-react'
import { useClickOutside } from '../../components/ui.jsx'

// 이름으로 찾아 추가하는 작은 선택창
export default function AddPicker({ label, options, onPick }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const ref = useRef()
  useClickOutside(ref, () => setOpen(false))
  const list = options.filter(o => o.label.includes(q))
  return (
    <span ref={ref} style={{ position: 'relative' }}>
      {open
        ? <input className="input" autoFocus style={{ width: 180, height: 26 }} placeholder="이름 검색" value={q} onChange={e => setQ(e.target.value)} />
        : <button className="text-link" onClick={() => setOpen(true)}><Plus size={12} />{label}</button>}
      {open && (
        <div className="dropdown" style={{ width: 200, right: 'auto' }}>
          {list.length === 0 && <span className="b2 c-subtle" style={{ padding: 8 }}>더 추가할 사람이 없어요</span>}
          {list.map(o => <button key={o.value} className="opt" onClick={() => { onPick(o.value); setQ('') }}>{o.label}</button>)}
        </div>
      )}
    </span>
  )
}
