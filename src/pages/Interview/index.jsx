import { useEffect } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { useLoading } from '../../store/useLoading.js'
import { useStore } from '../../store/useStore.js'
import PageTitle from '../../components/PageTitle.jsx'
import {
  canInterview,
  emptyRecord,
  firstQuestionId,
  isClosed,
  isDecided,
  ivStatus,
  sectionsOf,
} from '../../lib/interview.js'
import { BackLink, Badge } from '../../components/ui/index.js'
import { resultColor } from '../../lib/evaluation.js'
import Chat from '../../components/Chat.jsx'
import InfoBar from '../../components/InfoBar.jsx'
import EvalPanel from './EvalPanel.jsx'
import InterviewSkeleton from './InterviewSkeleton.jsx'
import QuestionPanel from './QuestionPanel.jsx'
import SourcePanel from './SourcePanel.jsx'

// 면접을 종료하면 오른쪽이 채팅에서 평가로 바뀐다
export default function Interview() {
  const { id } = useParams()
  const { state, api } = useStore()
  const loading = useLoading()
  const applicant = state.applicants.find(x => x.id === id)
  const ready = !loading && !!applicant && canInterview(state, applicant)
  const starting = ready && !state.records[id] && !isClosed(state, applicant)
  useEffect(() => {
    if (starting) api.interviews.start(id)
  }, [starting, id, api])
  if (loading) return <InterviewSkeleton />
  if (!applicant) return <div className="empty">지원자를 찾을 수 없어요</div>
  // 질문지를 저장하기 전에 주소로 바로 들어온 경우
  if (!ready) return <Navigate to={`/applicants/${id}/questionnaire`} replace />

  const sections = sectionsOf(state, applicant)
  const questions = sections.flatMap(s => s.questions.map(q => ({ ...q, section: s.name })))
  const record = state.records[id] || emptyRecord(firstQuestionId(sections))
  const index = Math.max(
    0,
    questions.findIndex(q => q.id === record.cur),
  )
  const ended = record.ended || isDecided(applicant.status.면접)
  const status = ivStatus(state, applicant)

  return (
    <div className="page">
      <div className="page-header flush">
        <PageTitle hidden title="면접" />
        <BackLink to="/applicants?tab=면접">지원자 목록</BackLink>
        <span className="spacer" />
        <InfoBar
          items={[
            ['이름', applicant.name],
            [
              '심사 상태',
              <Badge key="status" color={resultColor(status)}>
                {status}
              </Badge>,
            ],
            ['학번', applicant.studentId],
            ['학과', applicant.dept],
            ['현재 학기', applicant.semester],
            ['출생년도', applicant.birth],
            ['지원일', applicant.appliedAt],
          ]}
        />
      </div>
      <div className="body-row stretch iv-row">
        <SourcePanel
          applicantId={id}
          sections={sections}
          record={record}
          onPick={qid => api.interviews.goTo(id, qid)}
        />
        <QuestionPanel applicantId={id} record={record} questions={questions} index={index} ended={ended} />
        <section className="panel pad-24 col gap-24 iv-side">
          {ended ? (
            <EvalPanel applicant={applicant} record={record} questions={questions} question={questions[index]} />
          ) : (
            <Chat list={record.chat} onSend={text => api.interviews.sendChat(id, text)} />
          )}
        </section>
      </div>
    </div>
  )
}
