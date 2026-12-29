import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../store.jsx'
import { getAnswers, getQuestions } from '../../api/forms.js'
import { Button } from '../../components/ui.jsx'
import Timeline from './Timeline.jsx'

// 왼쪽 칸: 면접 질문지 ↔ 지원서
export default function SourcePanel({ applicantId, sections, record, onPick }) {
  const { state } = useStore()
  const nav = useNavigate()
  const [rail, setRail] = useState('질문지')
  const answers = getAnswers(applicantId, '서류')
  return (
    <>
      <div className="panel col gap-4 iv-rail">
        {['질문지', '지원서'].map(t => (
          <button key={t} onClick={() => setRail(t)} className={`b2 ${rail === t ? 'sb on' : 'm'}`} aria-pressed={rail === t}>{t}</button>
        ))}
      </div>
      <section className="panel col iv-list">
        <div className="row iv-list-head">
          <h2 className="h7 fill">{rail === '질문지' ? '면접 질문지' : '지원서'}</h2>
          {rail === '질문지' && <Button size="sm" variant="transparent" onClick={() => nav(`/applicants/${applicantId}/questionnaire`)}>질문지 수정</Button>}
        </div>
        {rail === '질문지' ? <Timeline sections={sections} currentId={record.cur} seen={record.seen || []} askers={record.askers} members={state.members} onPick={onPick} /> : (
          <div className="col gap-24 p-20">
            {getQuestions(state, '서류').map((q, i) => <div key={q.id} className="col gap-8"><h3 className="b2 sb">{i + 1}. {q.title}</h3><span className="b2 c-muted pre-line lh-16">{answers[q.id]}</span></div>)}
          </div>
        )}
      </section>
    </>
  )
}
