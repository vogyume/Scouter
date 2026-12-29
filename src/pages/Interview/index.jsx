import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useStore } from '../../store.jsx'
import PageTitle from '../../components/PageTitle.jsx'
import { emptyRecord, firstQuestionId, isClosed, isDecided, ivStatus, sectionsOf } from '../../lib/interview.js'
import { BackLink, Badge, resultColor } from '../../components/ui.jsx'
import Chat from '../../components/Chat.jsx'
import InfoBar from '../../components/InfoBar.jsx'
import EvalPanel from './EvalPanel.jsx'
import QuestionPanel from './QuestionPanel.jsx'
import SourcePanel from './SourcePanel.jsx'

// 면접 진행 · 평가: 질문지(지원서) / 지금 질문과 메모 / 채팅 → 면접이 끝나면 평가
export default function Interview() {
  const { id } = useParams()
  const { state, api } = useStore()
  const a = state.applicants.find(x => x.id === id)
  const starting = !!a && !state.records[id] && !isClosed(state, a)
  useEffect(() => { if (starting) api.interviews.start(id) }, [starting, id, api])
  if (!a) return <div className="empty">지원자를 찾을 수 없어요</div>

  const sections = sectionsOf(state, a)
  const questions = sections.flatMap(s => s.questions.map(q => ({ ...q, section: s.name })))
  const record = state.records[id] || emptyRecord(firstQuestionId(sections))
  const index = Math.max(0, questions.findIndex(q => q.id === record.cur))
  const ended = record.ended || isDecided(a.status.면접)
  const status = ivStatus(state, a)

  return (
    <div className="page">
      <div className="page-header flush">
        <PageTitle hidden title="면접" />
        <BackLink to="/applicants?tab=면접">지원자 목록</BackLink>
        <span className="spacer" />
        <InfoBar items={[['이름', a.name], ['심사 상태', <Badge key="status" color={resultColor(status)}>{status}</Badge>], ['학번', a.studentId], ['학과', a.dept], ['현재 학기', a.semester], ['출생년도', a.birth], ['지원일', a.appliedAt]]} />
      </div>
      <div className="body-row stretch iv-row">
        <SourcePanel applicantId={id} sections={sections} record={record} onPick={qid => api.interviews.goTo(id, qid)} />
        <QuestionPanel applicantId={id} record={record} questions={questions} index={index} ended={ended} />
        <section className="panel pad-24 col gap-24 iv-side">
          {ended ? <EvalPanel applicant={a} record={record} questions={questions} question={questions[index]} />
            : <Chat list={record.chat} onSend={text => api.interviews.sendChat(id, text)} />}
        </section>
      </div>
    </div>
  )
}
