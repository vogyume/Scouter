import { useEffect, useState } from 'react'

// 드래그 핸들로 순서를 바꾸는 목록. 끄는 동안 놓을 위치에 보라색 선을 보여준다.
// render(item, index, { handle, dragging }) — handle 은 핸들 요소에 펼쳐 넣는다.
export default function SortableList({ items, onMove, render, gap = 12, canDrag = () => true }) {
  const [armed, setArmed] = useState(null) // 핸들을 누른 항목
  const [from, setFrom] = useState(null)
  const [to, setTo] = useState(null) // 놓을 자리 (0..n)
  const reset = () => { setArmed(null); setFrom(null); setTo(null) }
  useEffect(() => { const up = () => setArmed(null); window.addEventListener('mouseup', up); return () => window.removeEventListener('mouseup', up) }, [])
  const drop = () => {
    if (from != null && to != null && to !== from && to !== from + 1) onMove(from, to > from ? to - 1 : to)
    reset()
  }
  return (
    <div className="col sortable" style={{ gap }}>
      {items.map((it, i) => {
        const drag = canDrag(it, i)
        return (
          <div key={it.id ?? i} className="sort-item" style={{ '--gap': `${gap}px` }}
            draggable={drag && armed === i}
            onDragStart={e => { if (armed !== i) return e.preventDefault(); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', ''); setFrom(i) }}
            onDragEnd={reset}
            onDragOver={e => {
              if (from == null) return
              e.preventDefault()
              const r = e.currentTarget.getBoundingClientRect()
              setTo(e.clientY < r.top + r.height / 2 ? i : i + 1)
            }}
            onDrop={e => { e.preventDefault(); drop() }}>
            {from != null && to === i && <span className="drop-line top" />}
            {render(it, i, {
              dragging: from === i,
              handle: drag ? { onMouseDown: () => setArmed(i) } : null,
            })}
            {from != null && to === items.length && i === items.length - 1 && <span className="drop-line bottom" />}
          </div>
        )
      })}
    </div>
  )
}
