import { useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../../store.jsx'
import PageTitle from '../../components/PageTitle.jsx'
import { getAnswers, getQuestions } from '../../api/forms.js'
import { docEvalOf, evalKey } from '../../lib/evaluation.js'
import { BackLink } from '../../components/ui.jsx'
import InfoBar from '../../components/InfoBar.jsx'
import PeerList from '../../components/PeerList.jsx'
import QaComments from '../../components/QaComments.jsx'
import EvalPanel from './EvalPanel.jsx'

// 서류 · 과제 평가: 지원자 목록 / 답변과 메모 / 평가
export default function DocEval() {
  const { id, stage } = useParams()
  const nav = useNavigate()
  const { state, api, session } = useStore()
  const a = state.applicants.find(x => x.id === id)
  if (!a) return <div className="empty">지원자를 찾을 수 없어요</div>

  const key = evalKey(id, stage)
  const questions = getQuestions(state, stage)
  const memoRef = questionId => ({ id, stage, questionId })

  return (
    <div className="page">
      <div className="page-header flush">
        <PageTitle hidden title={`${stage} 평가`} />
        <BackLink to={`/applicants?tab=${stage}`}>지원자 목록</BackLink>
        <span className="spacer" />
        <InfoBar items={[['이름', a.name], ['학번', a.studentId], ['학과', a.dept], ['현재 학기', a.semester], ['출생년도', a.birth], ['지원일', a.appliedAt]]} />
      </div>
      <div className="body-row stretch eval-row">
        <PeerList people={state.applicants.filter(x => x.status[stage] && x.part === a.part)} selectedId={id}
          isDone={p => docEvalOf(state, p.id, stage, session.me)?.submitted} onPick={pid => nav(`/applicants/${pid}/eval/${stage}`)} />
        <section className="panel fill answer-panel">
          <QaComments key={key} questions={questions} answers={getAnswers(id, stage)} comments={state.docComments[key]}
            onAdd={(qid, ...args) => api.docMemos.add(memoRef(qid), ...args)} onReply={(qid, ...args) => api.docMemos.reply(memoRef(qid), ...args)}
            onEdit={(qid, ...args) => api.docMemos.edit(memoRef(qid), ...args)} onDelete={(qid, ...args) => api.docMemos.remove(memoRef(qid), ...args)} />
        </section>
        <EvalPanel applicant={a} stage={stage} questions={questions} />
      </div>
    </div>
  )
}
