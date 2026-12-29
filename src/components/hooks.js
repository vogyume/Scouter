import { useEffect, useRef, useState } from 'react'

export function useClickOutside(ref, onOut) {
  useEffect(() => {
    const h = e => { if (ref.current && !ref.current.contains(e.target)) onOut() }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [ref, onOut])
}

// 펼침 목록 공용 동작: 바깥 클릭 · Esc로 닫고, 방향키 · Home · End로 항목(.opt)을 옮긴다
// ref와 onKeyDown은 여는 버튼과 목록을 함께 감싼 요소에 넣는다
export function useDropdown() {
  const [open, setOpen] = useState(false)
  const ref = useRef()
  const move = useRef(false) // 키보드로 여닫았으면 화면이 바뀐 뒤 초점도 옮긴다
  useClickOutside(ref, () => setOpen(false))

  useEffect(() => {
    if (!move.current) return
    move.current = false
    const at = s => ref.current.querySelector(s)
    ;(open ? at('.opt.sel') ?? at('.opt') : at('button'))?.focus()
  }, [open])

  // 키보드로 고르고 닫을 때는 여는 버튼으로 초점을 돌려준다
  const close = () => {
    move.current = !!ref.current.querySelector(':focus-visible')
    setOpen(false)
  }
  const onKeyDown = e => {
    if (e.nativeEvent.isComposing) return
    if (e.key === 'Escape' && open) { e.stopPropagation(); return close() }
    const typing = e.target.tagName === 'INPUT'
    if (!['ArrowDown', 'ArrowUp', ...(typing ? [] : ['Home', 'End'])].includes(e.key)) return
    e.preventDefault()
    if (!open) { move.current = true; return setOpen(true) }
    const opts = [...ref.current.querySelectorAll('.opt')], i = opts.indexOf(document.activeElement)
    const next = { ArrowDown: Math.min(i + 1, opts.length - 1), ArrowUp: Math.max(i - 1, 0), Home: 0, End: opts.length - 1 }[e.key]
    opts[next]?.focus()
  }
  return { open, setOpen, close, ref, onKeyDown }
}
