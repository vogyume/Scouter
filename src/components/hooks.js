import { useEffect, useRef, useState } from 'react'

export function useClickOutside(ref, onOut) {
  useEffect(() => {
    const handleMouseDown = e => {
      if (ref.current && !ref.current.contains(e.target)) onOut()
    }
    document.addEventListener('mousedown', handleMouseDown)
    return () => document.removeEventListener('mousedown', handleMouseDown)
  }, [ref, onOut])
}

// 드롭다운 공통 동작 (바깥 클릭·Esc로 닫기, 방향키·Home·End로 이동)
// ref와 onKeyDown은 버튼과 목록을 감싼 요소에 연결한다
export function useDropdown() {
  const [open, setOpen] = useState(false)
  const ref = useRef()
  const shouldFocus = useRef(false) // 키보드로 여닫은 경우에만 초점 이동
  useClickOutside(ref, () => setOpen(false))

  useEffect(() => {
    if (!shouldFocus.current) return
    shouldFocus.current = false
    const find = s => ref.current.querySelector(s)
    ;(open ? (find('.opt.sel') ?? find('.opt')) : find('button'))?.focus()
  }, [open])

  const close = () => {
    shouldFocus.current = !!ref.current.querySelector(':focus-visible')
    setOpen(false)
  }
  const onKeyDown = e => {
    if (e.nativeEvent.isComposing) return
    if (e.key === 'Escape' && open) {
      e.stopPropagation()
      return close()
    }
    const typing = e.target.tagName === 'INPUT'
    if (!['ArrowDown', 'ArrowUp', ...(typing ? [] : ['Home', 'End'])].includes(e.key)) return
    e.preventDefault()
    if (!open) {
      shouldFocus.current = true
      return setOpen(true)
    }
    const options = [...ref.current.querySelectorAll('.opt')]
    const index = options.indexOf(document.activeElement)
    const next = {
      ArrowDown: Math.min(index + 1, options.length - 1),
      ArrowUp: Math.max(index - 1, 0),
      Home: 0,
      End: options.length - 1,
    }[e.key]
    options[next]?.focus()
  }
  return { open, setOpen, close, ref, onKeyDown }
}

// 팝업이 열려 있는 동안 초점을 안에 가두고, 닫히면 열기 전 위치로 돌려준다
export function useFocusTrap(ref) {
  useEffect(() => {
    const before = document.activeElement
    ref.current.focus()
    const handleKeyDown = e => {
      if (e.key !== 'Tab') return
      const items = [...ref.current.querySelectorAll('a[href], button, input, select, textarea')].filter(
        el => !el.disabled && el.tabIndex >= 0 && el.offsetParent,
      )
      const current = document.activeElement
      const edge = e.shiftKey ? items[0] : items.at(-1)
      const outside = !ref.current.contains(current) || (e.shiftKey && current === ref.current)
      if (current !== edge && !outside) return
      e.preventDefault()
      ;(e.shiftKey ? items.at(-1) : items[0])?.focus()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      before?.focus?.()
    }
  }, [ref])
}
