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
      <div className="panel col gap-4 iv-rail" style={{ width: 44, flex: 'none', alignSelf: 'flex-start' }}>
        {['질문지', '지원서'].map(t => (
          <button key={t} onClick={() => setRail(t)} className={`b2 ${rail === t ? 'sb' : 'm'}`} style={{ writingMode: 'vertical-lr', padding: '12px 0 8px', borderRadius: 'var(--r-md)', letterSpacing: 4 /* 마지막 글자 뒤에도 붙어서 위 여백을 그만큼 더 준다 */, background: rail === t ? 'var(--violet-50)' : undefined, color: rail === t ? 'var(--violet-500)' : 'var(--text-muted)' }}>{t}</button>
        ))}
      </div>
      <section className="panel col iv-list" style={{ width: 360, flex: 'none' }}>
        <div className="row" style={{ padding: '18px 20px', borderBottom: '1px solid var(--line)' }}>
          <span className="h7 fill">{rail === '질문지' ? '면접 질문지' : '지원서'}</span>
          {rail === '질문지' && <Button size="sm" variant="transparent" style={{ borderRadius: 'var(--r-sm)', marginRight: -10 }} /* 버튼 상자가 아니라 글자 끝을 여백에 맞춘다 */ onClick={() => nav(`/applicants/${applicantId}/questionnaire`)}>질문지 수정</Button>}
        </div>
        {rail === '질문지' ? <Timeline sections={sections} currentId={record.cur} seen={record.seen || []} askers={record.askers} members={state.members} onPick={onPick} /> : (
          <div className="col gap-24" style={{ padding: 20 }}>
            {getQuestions(state, '서류').map((q, i) => <div key={q.id} className="col gap-8"><span className="b2 sb">{i + 1}. {q.title}</span><span className="b2 c-muted" style={{ whiteSpace: 'pre-line', lineHeight: 1.6 }}>{answers[q.id]}</span></div>)}
          </div>
        )}
      </section>
    </>
  )
}
