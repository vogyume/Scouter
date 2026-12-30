import { useNavigate, useParams } from 'react-router-dom'
import { useLoading } from '../../store/useLoading.js'
import { useStore } from '../../store/useStore.js'
import PageTitle from '../../components/PageTitle.jsx'
import { getAnswers, getQuestions } from '../../api/forms.js'
import { docEvalOf, evalKey } from '../../lib/evaluation.js'
import { BackLink } from '../../components/ui/index.js'
import InfoBar from '../../components/InfoBar.jsx'
import PeerList from '../../components/PeerList.jsx'
import QaComments from '../../components/QaComments.jsx'
import DocEvalSkeleton from './DocEvalSkeleton.jsx'
import EvalPanel from './EvalPanel.jsx'

export default function DocEval() {
  const { id, stage } = useParams()
  const navigate = useNavigate()
  const { state, api, session } = useStore()
  const loading = useLoading()
  const applicant = state.applicants.find(x => x.id === id)
  if (loading) return <DocEvalSkeleton stage={stage} />
  if (!applicant) return <div className="empty">지원자를 찾을 수 없어요</div>

  const memoKey = evalKey(id, stage)
  const questions = getQuestions(state, stage)
  const memoRef = questionId => ({ id, stage, questionId })

  return (
    <div className="page">
      <div className="page-header flush">
        <PageTitle hidden title={`${stage} 평가`} />
        <BackLink to={`/applicants?tab=${stage}`}>지원자 목록</BackLink>
        <span className="spacer" />
        <InfoBar
          items={[
            ['이름', applicant.name],
            ['학번', applicant.studentId],
            ['학과', applicant.dept],
            ['현재 학기', applicant.semester],
            ['출생년도', applicant.birth],
            ['지원일', applicant.appliedAt],
          ]}
        />
      </div>
      <div className="body-row stretch eval-row">
        <PeerList
          people={state.applicants.filter(x => x.status[stage] && x.part === applicant.part)}
          selectedId={id}
          isDone={p => docEvalOf(state, p.id, stage, session.me)?.submitted}
          onPick={pid => navigate(`/applicants/${pid}/eval/${stage}`)}
        />
        <section className="panel fill answer-panel">
          <QaComments
            key={memoKey}
            questions={questions}
            answers={getAnswers(id, stage)}
            comments={state.docComments[memoKey]}
            onAdd={(qid, ...args) => api.docMemos.add(memoRef(qid), ...args)}
            onReply={(qid, ...args) => api.docMemos.reply(memoRef(qid), ...args)}
            onEdit={(qid, ...args) => api.docMemos.edit(memoRef(qid), ...args)}
            onDelete={(qid, ...args) => api.docMemos.remove(memoRef(qid), ...args)}
          />
        </section>
        <EvalPanel applicant={applicant} stage={stage} questions={questions} />
      </div>
    </div>
  )
}
