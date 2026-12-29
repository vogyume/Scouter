import { useState } from 'react'
import { useStore } from '../../store.jsx'
import { EVAL_TABS } from '../../constants/recruiting.js'
import { average, docEvalOf, emptyDocEval, shortResult, sumByQuestions, sumMax } from '../../lib/evaluation.js'
import { isDecided } from '../../lib/interview.js'
import { UnderTabs } from '../../components/ui.jsx'
import DecisionPanel from '../../components/DecisionPanel.jsx'
import MyEval from './MyEval.jsx'
import PeerEvals from './PeerEvals.jsx'

// 오른쪽 평가 칸. 면접 평가와 같은 양식: 내 평가를 제출해야 '다른 평가자 평가'·'결과 결정' 탭이 열림
export default function EvalPanel({ applicant: a, stage, questions }) {
  const { state, api, session } = useStore()
  const status = a.status[stage], decided = isDecided(status)
  const [tab, setTab] = useState(decided ? '결과 결정' : '내 평가') // 평가 보기로 들어오면 결과부터
  const [open, setOpen] = useState({}) // 펼친 평가자

  const mine = docEvalOf(state, a.id, stage, session.me) || emptyDocEval()
  const peers = session.evaluators.map(id => ({ id, evaluation: docEvalOf(state, a.id, stage, id) }))
  const submitted = [mine, ...peers.map(p => p.evaluation)].filter(e => e?.submitted)
  const unlocked = mine.submitted || decided // 결과가 정해졌으면 제출하지 않았어도 볼 수 있음
  const view = unlocked ? tab : '내 평가'

  return (
    <section className="panel side-panel" style={{ gap: 28 }}>
      <UnderTabs tabs={EVAL_TABS} value={view} onChange={setTab}
        locked={unlocked ? [] : EVAL_TABS.slice(1)} lockedHint="내 평가를 제출하면 열려요" />
      {view === '내 평가' ? <MyEval applicantId={a.id} stage={stage} questions={questions} mine={mine} />
        : view === '다른 평가자 평가' ? <PeerEvals peers={peers} questions={questions} open={open} onToggle={id => setOpen(o => ({ ...o, [id]: !o[id] }))} />
        : <DecisionPanel stage={stage} results={submitted.map(e => shortResult(e.result))} options={['합격', '불합격']} evaluatorCount={peers.length + 1}
            average={average(submitted.map(e => sumByQuestions(questions, e.scores)))} max={sumMax(questions)} finalResult={decided && <>{stage} {status}</>} rejected={status === '불합격'}
            onDecide={pass => api.applicants.decide(a.id, stage, pass)} onUndo={() => api.applicants.undoDecision(a.id, stage)} />}
    </section>
  )
}
