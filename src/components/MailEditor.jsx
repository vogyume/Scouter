import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'

const escapeHtml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const chipClass = v => `var-chip ${v?.per ? 'per' : ''}`
const toHtml = (text, vars) =>
  escapeHtml(text)
    .replace(/\{([^{}\n]+)\}/g, (m, name) => {
      const v = vars.find(x => escapeHtml(x.name) === name)
      return v ? `<span class="${chipClass(v)}" contenteditable="false" data-var="${name}">${name}</span>` : m
    })
    .replace(/\n/g, '<br>')

function serialize(node) {
  let out = ''
  node.childNodes.forEach((child, i) => {
    if (child.nodeType === 3) out += child.textContent
    else if (child.nodeName === 'BR') out += '\n'
    else if (child.dataset?.var) out += `{${child.dataset.var}}`
    else if (child.nodeName === 'DIV' || child.nodeName === 'P')
      out += (i > 0 && !out.endsWith('\n') ? '\n' : '') + serialize(child)
    else out += serialize(child)
  })
  return out
}

// 변수는 칩으로 보여 주고, 저장은 {변수} 문자열로 한다
const MailEditor = forwardRef(function MailEditor(
  { value, onChange, vars, onSlash, onFocus, placeholder, single, label },
  ref,
) {
  const editorRef = useRef()
  const lastValue = useRef(null)
  const savedRange = useRef(null)

  useEffect(() => {
    if (value !== lastValue.current) {
      editorRef.current.innerHTML = toHtml(value, vars)
      lastValue.current = value
      savedRange.current = null
    }
  }, [value, vars])

  const saveRange = () => {
    const selection = window.getSelection()
    if (selection.rangeCount && editorRef.current.contains(selection.anchorNode))
      savedRange.current = selection.getRangeAt(0).cloneRange()
  }
  const emit = () => {
    let next = serialize(editorRef.current)
    if (single) next = next.replace(/\n/g, '')
    if (!next) editorRef.current.innerHTML = '' // 남은 <br>을 지워야 placeholder가 보인다
    lastValue.current = next
    onChange(next)
  }

  useImperativeHandle(ref, () => ({
    insertVar(v) {
      const chip = document.createElement('span')
      chip.className = chipClass(v)
      chip.contentEditable = 'false'
      chip.dataset.var = v.name
      chip.textContent = v.name
      let range = savedRange.current
      if (!range) {
        range = document.createRange()
        range.selectNodeContents(editorRef.current)
        range.collapse(false)
      }
      range.deleteContents()
      range.insertNode(chip)
      const space = document.createTextNode(' ')
      chip.after(space)
      const selection = window.getSelection()
      const caret = document.createRange()
      caret.setStartAfter(space)
      caret.collapse(true)
      selection.removeAllRanges()
      selection.addRange(caret)
      savedRange.current = caret
      emit()
      editorRef.current.focus()
    },
  }))

  return (
    <div
      ref={editorRef}
      className={single ? 'editor-subject h6 fill' : 'editor-body'}
      role="textbox"
      aria-label={label}
      aria-multiline={!single}
      contentEditable
      suppressContentEditableWarning
      data-placeholder={placeholder}
      onInput={emit}
      onFocus={onFocus}
      onKeyUp={saveRange}
      onMouseUp={saveRange}
      onBlur={saveRange}
      onPaste={e => {
        e.preventDefault()
        const t = e.clipboardData.getData('text/plain')
        document.execCommand('insertText', false, single ? t.replace(/\s*\n\s*/g, ' ') : t)
      }}
      onKeyDown={e => {
        if (e.nativeEvent.isComposing) return
        if (single && e.key === 'Enter') e.preventDefault()
        if (e.key === '/' && onSlash) {
          e.preventDefault()
          saveRange()
          onSlash()
        }
      }}
    />
  )
})
export default MailEditor
