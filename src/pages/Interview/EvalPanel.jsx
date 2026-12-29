import { useState } from 'react'
import { useStore } from '../../store/useStore.js'
import { EVAL_TABS } from '../../constants/recruiting.js'
import { average, emptyInterviewEval, sumScores } from '../../lib/evaluation.js'
import { isDecided } from '../../lib/interview.js'
import { UnderTabs } from '../../components/ui/index.js'
import DecisionPanel from '../../components/DecisionPanel.jsx'
import MyEval from './MyEval.jsx'
import PeerEvals from './PeerEvals.jsx'

// 내 평가를 제출해야 다른 탭이 열린다
export default function EvalPanel({ applicant, record, questions, question }) {
  const { api, session } = useStore()
  const status = applicant.status.면접
  const decided = isDecided(status)
  const [tab, setTab] = useState(decided ? '결과 결정' : '내 평가') // 평가 보기로 들어오면 결과부터
  const [open, setOpen] = useState({})

  const mine = record.evals[session.me] || emptyInterviewEval()
  const peers = session.evaluators.map(id => ({ id, evaluation: record.evals[id] }))
  const submitted = [{ ...mine, total: sumScores(mine.scores) }, ...peers.map(p => p.evaluation)].filter(
    e => e?.submitted,
  )
  const unlocked = mine.submitted || decided
  const view = unlocked ? tab : '내 평가'

  return (
    <>
      <UnderTabs
        label="평가"
        tabs={EVAL_TABS}
        value={view}
        onChange={setTab}
        locked={unlocked ? [] : EVAL_TABS.slice(1)}
        lockedHint="내 평가를 제출하면 열려요"
      />
      {view === '결과 결정' ? (
        <DecisionPanel
          stage="면접"
          results={submitted.map(e => e.result)}
          options={['합격', '보류', '불합격']}
          evaluatorCount={peers.length + 1}
          average={average(submitted.map(e => e.total))}
          max={100}
          finalResult={decided && status}
          rejected={status === '불합격'}
          onDecide={pass => api.applicants.decide(applicant.id, '면접', pass)}
          onUndo={() => api.applicants.undoDecision(applicant.id, '면접')}
        />
      ) : view === '내 평가' ? (
        <MyEval applicantId={applicant.id} questions={questions} question={question} mine={mine} />
      ) : (
        <PeerEvals
          peers={peers}
          question={question}
          open={open}
          onToggle={id => setOpen(o => ({ ...o, [id]: !o[id] }))}
        />
      )}
    </>
  )
}
