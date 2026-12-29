import { useEffect, useState } from 'react'

// 핸들을 끌어 순서를 바꾸는 목록
// render(item, index, { handle, dragging }): handle은 핸들 요소에 넣을 props
export default function SortableList({ items, onMove, render, canDrag = () => true }) {
  const [armed, setArmed] = useState(null)
  const [from, setFrom] = useState(null)
  const [to, setTo] = useState(null) // 놓을 위치 (0..n)
  const reset = () => {
    setArmed(null)
    setFrom(null)
    setTo(null)
  }
  useEffect(() => {
    const up = () => setArmed(null)
    window.addEventListener('mouseup', up)
    return () => window.removeEventListener('mouseup', up)
  }, [])
  const drop = () => {
    if (from != null && to != null && to !== from && to !== from + 1) onMove(from, to > from ? to - 1 : to)
    reset()
  }
  return (
    <div className="col sortable">
      {items.map((item, index) => {
        const draggable = canDrag(item, index)
        return (
          <div
            key={item.id ?? index}
            className="sort-item"
            draggable={draggable && armed === index}
            onDragStart={e => {
              if (armed !== index) return e.preventDefault()
              e.dataTransfer.effectAllowed = 'move'
              e.dataTransfer.setData('text/plain', '')
              setFrom(index)
            }}
            onDragEnd={reset}
            onDragOver={e => {
              if (from == null) return
              e.preventDefault()
              const rect = e.currentTarget.getBoundingClientRect()
              setTo(e.clientY < rect.top + rect.height / 2 ? index : index + 1)
            }}
            onDrop={e => {
              e.preventDefault()
              drop()
            }}
          >
            {from != null && to === index && <span className="drop-line top" />}
            {render(item, index, {
              dragging: from === index,
              handle: draggable ? { onMouseDown: () => setArmed(index) } : null,
            })}
            {from != null && to === items.length && index === items.length - 1 && <span className="drop-line bottom" />}
          </div>
        )
      })}
    </div>
  )
}
