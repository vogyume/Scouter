import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../store/useStore.js'
import { getAnswers, getQuestions } from '../../api/forms.js'
import { Button } from '../../components/ui/index.js'
import Timeline from './Timeline.jsx'

// 면접 질문지 ↔ 지원서
export default function SourcePanel({ applicantId, sections, record, onPick }) {
  const { state } = useStore()
  const navigate = useNavigate()
  const [tab, setTab] = useState('질문지')
  const answers = getAnswers(applicantId, '서류')
  return (
    <>
      <div className="panel col gap-4 iv-rail">
        {['질문지', '지원서'].map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`b2 ${tab === t ? 'sb on' : 'm'}`}
            aria-pressed={tab === t}
          >
            {t}
          </button>
        ))}
      </div>
      <section className="panel col iv-list">
        <div className="row iv-list-head">
          <h2 className="h7 fill">{tab === '질문지' ? '면접 질문지' : '지원서'}</h2>
          {tab === '질문지' && (
            <Button
              size="sm"
              variant="transparent"
              onClick={() => navigate(`/applicants/${applicantId}/questionnaire`)}
            >
              질문지 수정
            </Button>
          )}
        </div>
        {tab === '질문지' ? (
          <Timeline
            sections={sections}
            currentId={record.cur}
            seen={record.seen || []}
            askers={record.askers}
            members={state.members}
            onPick={onPick}
          />
        ) : (
          <div className="col gap-24 p-20">
            {getQuestions(state, '서류').map((q, i) => (
              <div key={q.id} className="col gap-8">
                <h3 className="b2 sb">
                  {i + 1}. {q.title}
                </h3>
                <span className="b2 c-muted pre-line lh-16">{answers[q.id]}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  )
}
