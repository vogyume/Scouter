import { useState } from 'react'
import { GripVertical, X } from 'lucide-react'
import { ScoreInput } from './ui/index.js'

// 면접 질문 카드 (질문·배점·요구조건)
export default function QuestionCard({ question, onChange, onRemove, over, handle, dragging, readOnly }) {
  const [adding, setAdding] = useState(false)
  const [tag, setTag] = useState('')
  const edit = fn => {
    const next = structuredClone(question)
    fn(next)
    onChange(next)
  }
  return (
    <div className={`card qcard ${dragging ? 'dragging' : ''}`}>
      {handle && (
        <span className="qcard-handle" aria-label="순서 바꾸기" {...handle}>
          <GripVertical size={16} />
        </span>
      )}
      {onRemove && (
        <button className="qcard-cancel" aria-label="질문 삭제" onClick={onRemove}>
          <X size={12} strokeWidth={3} />
        </button>
      )}
      <div className="col gap-24">
        <div className="col gap-16">
          <div className="col gap-8">
            <div className="row gap-12 items-start">
              <textarea
                className="qcard-title fill"
                rows={1}
                aria-label="질문"
                readOnly={readOnly}
                value={question.text}
                placeholder="질문을 입력하세요"
                onChange={e =>
                  edit(next => {
                    next.text = e.target.value
                  })
                }
              />
              <span className="row gap-8 b2 c-muted no-shrink">
                <ScoreInput
                  label="배점"
                  value={question.max}
                  max={over ? -1 : 100}
                  disabled={readOnly}
                  onChange={v =>
                    edit(next => {
                      next.max = v
                    })
                  }
                />
                점
              </span>
            </div>
          </div>
          <div className="tag-row">
            {(question.tags || []).map((t, i) => (
              <span key={i} className="tag">
                {t}
                {!readOnly && (
                  <button
                    className="hover-only"
                    aria-label="요구조건 빼기"
                    onClick={() =>
                      edit(next => {
                        next.tags.splice(i, 1)
                      })
                    }
                  >
                    <X size={11} />
                  </button>
                )}
              </span>
            ))}
            {readOnly ? null : adding ? (
              <input
                className="input tag-input"
                autoFocus
                aria-label="요구조건"
                value={tag}
                placeholder="요구조건 입력 후 Enter"
                onChange={e => setTag(e.target.value)}
                onBlur={() => setAdding(false)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.nativeEvent.isComposing && tag.trim()) {
                    edit(next => {
                      ;(next.tags ??= []).push(tag.trim())
                    })
                    setTag('')
                    setAdding(false)
                  }
                }}
              />
            ) : (
              <button className="qcard-add" onClick={() => setAdding(true)}>
                + 요구조건
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
