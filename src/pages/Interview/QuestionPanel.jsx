import { useState } from 'react'
import { useStore } from '../../store.jsx'
import { memberName } from '../../lib/members.js'
import { memoCount } from '../../lib/memo.js'
import { Button, Select } from '../../components/ui.jsx'
import Comments from '../../components/Comments.jsx'

// 가운데 칸: 지금 묻는 질문, 질문자, 메모, 이전/다음 이동
export default function QuestionPanel({ applicantId, record, questions, index, ended }) {
  const { state, api, session, toast } = useStore()
  const [drafts, setDrafts] = useState({}) // 질문별로 쓰던 메모
  const cur = questions[index]
  const memoRef = { id: applicantId, questionId: cur.id }
  const goTo = i => api.interviews.goTo(applicantId, questions[i].id)
  const end = () => { api.interviews.end(applicantId); toast('면접을 종료했어요. 이제 평가를 작성해 주세요') }
  return (
    <section className="panel col fill">
      <div className="col gap-16" style={{ padding: '28px 32px 24px', borderBottom: '1px solid var(--line)' }}>
        <div className="col gap-12">
          <span className="b2 m c-muted">{cur.section}</span>
          <span className="h6">{cur.text}</span>
        </div>
        {(cur.tags?.length > 0 || !ended) && (
          <div className="col gap-12">
            {cur.tags?.length > 0 && <div className="row gap-8"><span className="cap m c-muted q-info">요구조건</span>
              <div className="row gap-6 fill" style={{ flexWrap: 'wrap' }}>{cur.tags.map(t => <span key={t} className="tag">{t}</span>)}</div></div>}
            {/* 질문자는 면접을 진행하면서 지원자마다 정한다 */}
            {!ended && <div className="row gap-8"><span className="cap m c-muted q-info">질문자</span>
              <Select key={cur.id} label="질문자" size="xs" width={120} value={record.askers?.[cur.id] ?? ''}
                options={[{ value: '', label: '미할당' }, ...[session.me, ...session.evaluators].map(m => ({ value: m, label: memberName(state.members, m) }))]}
                onChange={v => api.interviews.setAsker(applicantId, cur.id, v)} /></div>}
          </div>
        )}
      </div>
      <div className="col gap-16 fill" style={{ padding: '24px 32px', overflow: 'auto' }}>
        <span className="h7">메모 <span className="b1 r c-subtle">{memoCount(record.comments[cur.id])}</span></span>
        <Comments key={cur.id} plain list={record.comments[cur.id]}
          draft={drafts[cur.id] || ''} onDraft={t => setDrafts(d => ({ ...d, [cur.id]: t }))}
          onAdd={(...args) => api.interviews.memos.add(memoRef, ...args)} onReply={(...args) => api.interviews.memos.reply(memoRef, ...args)}
          onEdit={(...args) => api.interviews.memos.edit(memoRef, ...args)} onDelete={(...args) => api.interviews.memos.remove(memoRef, ...args)} />
      </div>
      <div className="row" style={{ padding: '12px 24px', borderTop: '1px solid var(--line)' }}>
        <Button disabled={index === 0} onClick={() => goTo(index - 1)}>이전 질문</Button><span className="spacer" />
        {!ended && index === questions.length - 1
          ? <Button variant="primary" onClick={end}>면접 종료</Button>
          : index < questions.length - 1 && <Button variant="subprimary" onClick={() => goTo(index + 1)}>다음 질문</Button>}
      </div>
    </section>
  )
}
