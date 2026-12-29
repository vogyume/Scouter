import { useLayoutEffect, useRef, useState } from 'react'
import { MessageSquare, MessageSquarePlus } from 'lucide-react'
import { memoCount } from '../lib/memo.js'
import Comments from './Comments.jsx'

// 답변: 문단마다 8 간격
function AnswerText({ text }) {
  return <div className="answer">{String(text ?? '').split(/\r?\n/).filter(Boolean).map((t, i) => <p key={i}>{t}</p>)}</div>
}

// 문항 목록 + 선택한 문항 옆 메모 칸 · 처음엔 닫혀 있음 (서류·과제 평가, 질문지 설계 공용)
export default function QaComments({ questions, answers, comments = {}, onAdd, onReply, onEdit, onDelete }) {
  const [selQ, setSelQ] = useState(null)
  // 메모 칸을 선택한 문항 제목과 같은 높이에 연다
  const qColRef = useRef(null)
  const [cmTop, setCmTop] = useState(0)
  useLayoutEffect(() => {
    const col = qColRef.current
    if (!col) return
    const measure = () => {
      const b = col.querySelector(`[data-q="${selQ}"]`)
      setCmTop(b ? Math.max(0, b.offsetTop - col.offsetTop + 10) : 0) // qa-block 안쪽 여백 10
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(col)
    return () => ro.disconnect()
  }, [selQ])
  const qIndex = questions.findIndex(q => q.id === selQ)
  const box = qid => <Comments inputFirst list={comments[qid]} placeholder="메모를 입력하고 Enter로 추가" onAdd={t => onAdd(qid, t)} onReply={(cid, t) => onReply(qid, cid, t)}
    onEdit={(...a) => onEdit(qid, ...a)} onDelete={(...a) => onDelete(qid, ...a)} />
  return (
    <div className="qa-cm">
      <div className="col gap-48 fill" ref={qColRef}>
        {questions.map((q, i) => {
          const n = memoCount(comments[q.id])
          return (
            <div key={q.id} data-q={q.id} className={`qa-block ${selQ === q.id ? 'sel' : ''}`} onClick={() => setSelQ(q.id)}>
              <div className="qa">
                <span className="qa-num">{i + 1}</span>
                <div className="col gap-16 fill">
                  <div className="row gap-8"><span className="h7 bd fill">{q.title}</span>
                    <button className={`memo-btn ${n > 0 ? 'has' : ''}`} aria-expanded={selQ === q.id} aria-label={selQ === q.id ? '메모 닫기' : n > 0 ? `메모 ${n}개 보기` : '메모 추가'}
                      onClick={e => { e.stopPropagation(); setSelQ(selQ === q.id ? null : q.id) }}>{n > 0 ? <><MessageSquare size={14} />{n}</> : <MessageSquarePlus size={16} />}</button></div>
                  <AnswerText text={answers[q.id]} />
                </div>
              </div>
              {selQ === q.id && <div className="q-comments-inline" onClick={e => e.stopPropagation()}>{box(q.id)}</div>}
            </div>
          )
        })}
      </div>
      {selQ && <div className="col gap-12 q-comments" style={{ '--cm-top': `${cmTop}px` }}>
        <div className="row gap-12 b2 m c-muted">{qIndex + 1}번 문항<span className="fill" style={{ height: 1, background: 'var(--grey-200)' }} /></div>
        {box(selQ)}
      </div>}
    </div>
  )
}
