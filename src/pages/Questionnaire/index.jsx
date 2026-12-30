import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useLoading } from '../../store/useLoading.js'
import { useStore } from '../../store/useStore.js'
import PageTitle from '../../components/PageTitle.jsx'
import InfoBar from '../../components/InfoBar.jsx'
import PeerList from '../../components/PeerList.jsx'
import QaComments from '../../components/QaComments.jsx'
import { BackLink, UnderTabs } from '../../components/ui/index.js'
import { getAnswers, getQuestions } from '../../api/forms.js'
import { shortAt } from '../../lib/date.js'
import { evalKey } from '../../lib/evaluation.js'
import { isClosed } from '../../lib/interview.js'
import ClosedPanel from './ClosedPanel.jsx'
import PersonalQuestions from './PersonalQuestions.jsx'
import QuestionnaireSkeleton from './QuestionnaireSkeleton.jsx'

const MEMO_STAGES = { 지원서: '서류', 과제: '과제' }

export default function Questionnaire() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { state, api } = useStore()
  const loading = useLoading()
  const [tab, setTab] = useState('지원서')
  const [draft, setDraft] = useState('')
  if (loading) return <QuestionnaireSkeleton />

  const applicant = state.applicants.find(a => a.id === id)
  if (!applicant) return <div className="empty">지원자를 찾을 수 없어요</div>

  const peers = state.applicants.filter(a => a.status.면접 && a.part === applicant.part)
  const stage = MEMO_STAGES[tab]
  const memoKey = evalKey(id, stage)
  const memoRef = questionId => ({ id, stage, questionId })

  return (
    <div className="page">
      <div className="page-header flush">
        <PageTitle hidden title="질문지 설계" />
        <BackLink to="/applicants?tab=면접">지원자 목록</BackLink>
        <span className="spacer" />
        <InfoBar
          items={[
            ['이름', applicant.name],
            ['학번', applicant.studentId],
            ['학과', applicant.dept],
            ['면접 일시', applicant.interviewAt ? shortAt(applicant.interviewAt) : '—'],
          ]}
        />
      </div>
      <div className="body-row stretch eval-row">
        <PeerList
          people={peers}
          selectedId={id}
          isDone={person => state.questionnaireSaved[person.id]}
          onPick={personId => navigate(`/applicants/${personId}/questionnaire`)}
        />
        <section className="panel fill col gap-32 main-panel">
          <UnderTabs label="지원자가 낸 자료" tabs={Object.keys(MEMO_STAGES)} value={tab} onChange={setTab} />
          {/* 서류·과제 평가와 메모를 공유한다 */}
          <QaComments
            key={memoKey}
            questions={getQuestions(state, stage)}
            answers={getAnswers(id, stage)}
            comments={state.docComments[memoKey]}
            onAdd={(questionId, ...args) => api.docMemos.add(memoRef(questionId), ...args)}
            onReply={(questionId, ...args) => api.docMemos.reply(memoRef(questionId), ...args)}
            onEdit={(questionId, ...args) => api.docMemos.edit(memoRef(questionId), ...args)}
            onDelete={(questionId, ...args) => api.docMemos.remove(memoRef(questionId), ...args)}
          />
        </section>
        {isClosed(state, applicant) ? (
          <ClosedPanel applicant={applicant} />
        ) : (
          <PersonalQuestions applicantId={id} draft={draft} onDraft={setDraft} />
        )}
      </div>
    </div>
  )
}
