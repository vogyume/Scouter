import { useState } from 'react'
import { useStore } from '../../store/useStore.js'
import { memberName } from '../../lib/members.js'
import { memoCount } from '../../lib/memo.js'
import { Button, Select } from '../../components/ui/index.js'
import Comments from '../../components/Comments.jsx'

// 현재 질문, 질문자, 메모
export default function QuestionPanel({ applicantId, record, questions, index, ended }) {
  const { state, api, session, toast } = useStore()
  const [drafts, setDrafts] = useState({}) // 질문별로 작성 중인 메모
  const question = questions[index]
  const memoRef = { id: applicantId, questionId: question.id }
  const goTo = i => api.interviews.goTo(applicantId, questions[i].id)
  const end = () => {
    api.interviews.end(applicantId)
    toast('면접을 종료했어요. 이제 평가를 작성해 주세요')
  }
  return (
    <section className="panel col fill">
      <div className="col gap-16 iv-question">
        <div className="col gap-12">
          <span className="b2 m c-muted">{question.section}</span>
          <h2 className="h6">{question.text}</h2>
        </div>
        {(question.tags?.length > 0 || !ended) && (
          <div className="col gap-12">
            {question.tags?.length > 0 && (
              <div className="row gap-8">
                <span className="cap m c-muted q-info">요구조건</span>
                <div className="row gap-6 fill wrap">
                  {question.tags.map(t => (
                    <span key={t} className="tag">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {!ended && (
              <div className="row gap-8">
                <span className="cap m c-muted q-info">질문자</span>
                <Select
                  key={question.id}
                  label="질문자"
                  size="xs"
                  width={120}
                  value={record.askers?.[question.id] ?? ''}
                  options={[
                    { value: '', label: '미할당' },
                    ...[session.me, ...session.evaluators].map(m => ({
                      value: m,
                      label: memberName(state.members, m),
                    })),
                  ]}
                  onChange={v => api.interviews.setAsker(applicantId, question.id, v)}
                />
              </div>
            )}
          </div>
        )}
      </div>
      <div className="col gap-16 fill iv-memo">
        <h2 className="h7">
          메모 <span className="b1 r c-subtle">{memoCount(record.comments[question.id])}</span>
        </h2>
        <Comments
          key={question.id}
          plain
          list={record.comments[question.id]}
          draft={drafts[question.id] || ''}
          onDraft={t => setDrafts(d => ({ ...d, [question.id]: t }))}
          onAdd={(...args) => api.interviews.memos.add(memoRef, ...args)}
          onReply={(...args) => api.interviews.memos.reply(memoRef, ...args)}
          onEdit={(...args) => api.interviews.memos.edit(memoRef, ...args)}
          onDelete={(...args) => api.interviews.memos.remove(memoRef, ...args)}
        />
      </div>
      <div className="row iv-move">
        <Button disabled={index === 0} onClick={() => goTo(index - 1)}>
          이전 질문
        </Button>
        <span className="spacer" />
        {!ended && index === questions.length - 1 ? (
          <Button variant="primary" onClick={end}>
            면접 종료
          </Button>
        ) : (
          index < questions.length - 1 && (
            <Button variant="subprimary" onClick={() => goTo(index + 1)}>
              다음 질문
            </Button>
          )
        )}
      </div>
    </section>
  )
}
