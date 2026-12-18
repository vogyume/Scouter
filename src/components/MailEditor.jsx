import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
export const toHtml = (text, vars) => esc(text)
  .replace(/\{([^{}\n]+)\}/g, (m, name) => vars.includes(name) ? `<span class="var-chip" contenteditable="false" data-var="${name}">${name}</span>` : m)
  .replace(/\n/g, '<br>')

function serialize(node) {
  let out = ''
  node.childNodes.forEach((n, i) => {
    if (n.nodeType === 3) out += n.textContent
    else if (n.nodeName === 'BR') out += '\n'
    else if (n.dataset?.var) out += `{${n.dataset.var}}`
    else if (n.nodeName === 'DIV' || n.nodeName === 'P') out += (i > 0 && !out.endsWith('\n') ? '\n' : '') + serialize(n)
    else out += serialize(n)
  })
  return out
}

// 본문 편집기: 변수는 보라색 칩으로 보이고, 저장은 {변수} 문자열로 한다
const MailEditor = forwardRef(function MailEditor({ value, onChange, vars, onSlash, placeholder }, ref) {
  const el = useRef()
  const last = useRef(null)
  const range = useRef(null)

  useEffect(() => {
    if (value !== last.current) { el.current.innerHTML = toHtml(value, vars); last.current = value }
  }, [value, vars])

  const save = () => { const s = window.getSelection(); if (s.rangeCount && el.current.contains(s.anchorNode)) range.current = s.getRangeAt(0).cloneRange() }
  const emit = () => { const v = serialize(el.current); last.current = v; onChange(v) }

  useImperativeHandle(ref, () => ({
    insertVar(name) {
      const chip = document.createElement('span')
      chip.className = 'var-chip'; chip.contentEditable = 'false'; chip.dataset.var = name; chip.textContent = name
      let r = range.current
      if (!r) { r = document.createRange(); r.selectNodeContents(el.current); r.collapse(false) }
      r.deleteContents(); r.insertNode(chip)
      const after = document.createTextNode(' '); chip.after(after)
      const s = window.getSelection(); const nr = document.createRange(); nr.setStartAfter(after); nr.collapse(true); s.removeAllRanges(); s.addRange(nr)
      range.current = nr; emit(); el.current.focus()
    },
  }))

  return (
    <div ref={el} className="editor-body" contentEditable suppressContentEditableWarning data-placeholder={placeholder}
      onInput={emit} onKeyUp={save} onMouseUp={save} onBlur={save}
      onKeyDown={e => { if (e.key === '/' && onSlash) { e.preventDefault(); save(); onSlash() } }} />
  )
})
export default MailEditor
