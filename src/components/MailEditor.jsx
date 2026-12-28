import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const chipClass = v => `var-chip ${v?.per ? 'per' : ''}`
const toHtml = (text, vars) => esc(text)
  .replace(/\{([^{}\n]+)\}/g, (m, name) => { const v = vars.find(x => esc(x.name) === name); return v ? `<span class="${chipClass(v)}" contenteditable="false" data-var="${name}">${name}</span>` : m })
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

// 제목·본문 편집기: 변수는 칩으로 보이고(공통 보라 · 사람마다 다름 청록), 저장은 {변수} 문자열로 한다
const MailEditor = forwardRef(function MailEditor({ value, onChange, vars, onSlash, onFocus, placeholder, single, label }, ref) {
  const el = useRef()
  const last = useRef(null)
  const range = useRef(null)

  useEffect(() => {
    if (value !== last.current) { el.current.innerHTML = toHtml(value, vars); last.current = value; range.current = null }
  }, [value, vars])

  const save = () => { const s = window.getSelection(); if (s.rangeCount && el.current.contains(s.anchorNode)) range.current = s.getRangeAt(0).cloneRange() }
  const emit = () => {
    let v = serialize(el.current)
    if (single) v = v.replace(/\n/g, '')
    if (!v) el.current.innerHTML = '' // 남은 <br>을 지워 안내 문구가 다시 보이게
    last.current = v; onChange(v)
  }

  useImperativeHandle(ref, () => ({
    insertVar(v) {
      const chip = document.createElement('span')
      chip.className = chipClass(v); chip.contentEditable = 'false'; chip.dataset.var = v.name; chip.textContent = v.name
      let r = range.current
      if (!r) { r = document.createRange(); r.selectNodeContents(el.current); r.collapse(false) }
      r.deleteContents(); r.insertNode(chip)
      const after = document.createTextNode(' '); chip.after(after)
      const s = window.getSelection(); const nr = document.createRange(); nr.setStartAfter(after); nr.collapse(true); s.removeAllRanges(); s.addRange(nr)
      range.current = nr; emit(); el.current.focus()
    },
  }))

  return (
    <div ref={el} className={single ? 'editor-subject h6 fill' : 'editor-body'} role="textbox" aria-label={label} aria-multiline={!single} contentEditable suppressContentEditableWarning data-placeholder={placeholder}
      onInput={emit} onFocus={onFocus} onKeyUp={save} onMouseUp={save} onBlur={save}
      onPaste={e => { e.preventDefault(); const t = e.clipboardData.getData('text/plain'); document.execCommand('insertText', false, single ? t.replace(/\s*\n\s*/g, ' ') : t) }}
      onKeyDown={e => {
        if (e.nativeEvent.isComposing) return
        if (single && e.key === 'Enter') e.preventDefault()
        if (e.key === '/' && onSlash) { e.preventDefault(); save(); onSlash() }
      }} />
  )
})
export default MailEditor
