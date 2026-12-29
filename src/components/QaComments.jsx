import { useLayoutEffect, useRef, useState } from 'react'
import { MessageSquare, MessageSquarePlus } from 'lucide-react'
import { memoCount } from '../lib/memo.js'
import Comments from './Comments.jsx'

function AnswerText({ text }) {
  return (
    <div className="answer">
      {String(text ?? '')
        .split(/\r?\n/)
        .filter(Boolean)
        .map((t, i) => (
          <p key={i}>{t}</p>
        ))}
    </div>
  )
}

// 문항별 답변과 메모. 메모 칸은 아이콘을 눌러 연다
export default function QaComments({ questions, answers, comments = {}, onAdd, onReply, onEdit, onDelete }) {
  const [selectedId, setSelectedId] = useState(null)
  // 메모 칸을 선택한 문항과 같은 높이에 맞춘다
  const columnRef = useRef(null)
  const [memoTop, setMemoTop] = useState(0)
  useLayoutEffect(() => {
    const column = columnRef.current
    if (!column) return
    const measure = () => {
      const question = column.querySelector(`[data-q="${selectedId}"] .qa`)
      setMemoTop(question ? question.offsetTop - column.offsetTop : 0)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(column)
    return () => observer.disconnect()
  }, [selectedId])
  const selectedIndex = questions.findIndex(q => q.id === selectedId)
  const renderMemos = qid => (
    <Comments
      inputFirst
      list={comments[qid]}
      placeholder="메모를 입력하고 Enter로 추가"
      onAdd={t => onAdd(qid, t)}
      onReply={(cid, t) => onReply(qid, cid, t)}
      onEdit={(...a) => onEdit(qid, ...a)}
      onDelete={(...a) => onDelete(qid, ...a)}
    />
  )
  return (
    <div className="qa-cm">
      <div className="col gap-48 fill" ref={columnRef}>
        {questions.map((q, i) => {
          const count = memoCount(comments[q.id])
          return (
            <div key={q.id} data-q={q.id} className={`qa-block ${selectedId === q.id ? 'sel' : ''}`}>
              <div className="qa">
                <span className="qa-num">{i + 1}</span>
                <div className="col gap-16 fill">
                  <div className="row gap-8">
                    <h2 className="h7 bd fill">{q.title}</h2>
                    <button
                      className={`memo-btn ${count > 0 ? 'has' : ''}`}
                      aria-expanded={selectedId === q.id}
                      aria-label={selectedId === q.id ? '메모 닫기' : count > 0 ? `메모 ${count}개 보기` : '메모 추가'}
                      onClick={() => setSelectedId(selectedId === q.id ? null : q.id)}
                    >
                      {count > 0 ? (
                        <>
                          <MessageSquare size={14} />
                          {count}
                        </>
                      ) : (
                        <MessageSquarePlus size={16} />
                      )}
                    </button>
                  </div>
                  <AnswerText text={answers[q.id]} />
                </div>
              </div>
              {selectedId === q.id && <div className="q-comments-inline">{renderMemos(q.id)}</div>}
            </div>
          )
        })}
      </div>
      {selectedId && (
        <div className="col gap-12 q-comments" style={{ '--cm-top': `${memoTop}px` }}>
          <div className="row gap-12 b2 m c-muted">
            {selectedIndex + 1}번 문항
            <span className="fill hr" />
          </div>
          {renderMemos(selectedId)}
        </div>
      )}
    </div>
  )
}
