import { useRef, useState } from 'react'
import { MoreVertical, Pencil, Trash2 } from 'lucide-react'
import { useStore } from '../store/useStore.js'
import { memberName } from '../lib/members.js'
import { useClickOutside } from './hooks.js'
import { Button } from './ui/index.js'

function MemoMenu({ onEdit, onDelete }) {
  const [open, setOpen] = useState(false)
  const ref = useRef()
  useClickOutside(ref, () => setOpen(false))
  return (
    <span
      className="memo-more"
      ref={ref}
      onKeyDown={e => {
        if (e.key === 'Escape') setOpen(false)
      }}
    >
      <button className="icon-btn" aria-label="메모 더보기" aria-expanded={open} onClick={() => setOpen(o => !o)}>
        <MoreVertical size={16} />
      </button>
      {open && (
        <div className="more-menu">
          <button
            onClick={() => {
              setOpen(false)
              onEdit()
            }}
          >
            <Pencil size={16} />
            수정하기
          </button>
          <button
            onClick={() => {
              setOpen(false)
              onDelete()
            }}
          >
            <Trash2 size={16} />
            삭제하기
          </button>
        </div>
      )}
    </span>
  )
}

function MemoItem({ m, onEdit, onDelete }) {
  const { state, session } = useStore()
  const [draft, setDraft] = useState(null)
  const save = () => {
    if (draft.trim()) {
      if (draft.trim() !== m.text) onEdit(draft.trim())
      setDraft(null)
    }
  }
  if (m.deleted) return <div className="text c-disabled">삭제된 메모예요</div>
  return (
    <>
      <div className="memo-head">
        <span className="fill">
          <span className="who">{memberName(state.members, m.author)}</span>
          <span className="when">
            {m.time}
            {m.edited && ' · 수정됨'}
          </span>
        </span>
        {m.author === session.me && draft == null && <MemoMenu onEdit={() => setDraft(m.text)} onDelete={onDelete} />}
      </div>
      {draft == null ? (
        <div className="text">{m.text}</div>
      ) : (
        <div className="col gap-8">
          <textarea
            className="textarea memo-input"
            rows={1}
            autoFocus
            aria-label="메모 수정"
            value={draft}
            onChange={e => setDraft(e.target.value)}
            onFocus={e => e.target.setSelectionRange(e.target.value.length, e.target.value.length)}
            onKeyDown={e => {
              if (e.nativeEvent.isComposing) return
              if (e.key === 'Escape') setDraft(null)
              else if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                save()
              }
            }}
          />
          <div className="row gap-8 end">
            <Button size="sm" variant="transparent" onClick={() => setDraft(null)}>
              취소
            </Button>
            <Button size="sm" variant="primary" disabled={!draft.trim()} onClick={save}>
              저장
            </Button>
          </div>
        </div>
      )}
    </>
  )
}

// draft/onDraft를 넘기면 작성 중인 글을 부모가 보관한다
export default function Comments({
  list = [],
  onAdd,
  onReply,
  onEdit,
  onDelete,
  placeholder = '메모를 남겨주세요',
  inputFirst,
  plain,
  draft,
  onDraft,
}) {
  const [ownText, setOwnText] = useState('')
  const [replyTo, setReplyTo] = useState(null)
  const [replyText, setReplyText] = useState('')
  const text = draft ?? ownText
  const setText = onDraft ?? setOwnText
  const input = (
    <textarea
      className="textarea memo-input"
      rows={1}
      aria-label="메모"
      placeholder={placeholder}
      value={text}
      onChange={e => setText(e.target.value)}
      onKeyDown={e => {
        if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
          e.preventDefault()
          if (text.trim()) {
            onAdd(text.trim())
            setText('')
          }
        }
      }}
    />
  )
  return (
    <div className={`col ${plain ? 'gap-24 memo-plain' : 'gap-12'}`}>
      {inputFirst && input}
      {list.map(memo => (
        <div key={memo.id} className="comment">
          <MemoItem m={memo} onEdit={t => onEdit(memo.id, null, t)} onDelete={() => onDelete(memo.id, null)} />
          {!memo.deleted && (
            <button className="reply-btn" onClick={() => setReplyTo(replyTo === memo.id ? null : memo.id)}>
              답글
            </button>
          )}
          {memo.replies?.map((reply, i) => (
            <div key={reply.id ?? i} className="comment reply mt-6">
              <MemoItem m={reply} onEdit={t => onEdit(memo.id, i, t)} onDelete={() => onDelete(memo.id, i)} />
            </div>
          ))}
          {replyTo === memo.id && !memo.deleted && (
            <input
              className="input"
              autoFocus
              aria-label="답글"
              placeholder="답글을 입력하고 Enter로 추가"
              value={replyText}
              onChange={e => setReplyText(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.nativeEvent.isComposing && replyText.trim()) {
                  onReply(memo.id, replyText.trim())
                  setReplyText('')
                  setReplyTo(null)
                }
              }}
            />
          )}
        </div>
      ))}
      {!inputFirst && input}
    </div>
  )
}
