import { useState } from 'react'
import { useStore } from '../../store/useStore.js'
import { EVAL_TABS } from '../../constants/recruiting.js'
import { average, docEvalOf, emptyDocEval, shortResult, sumByQuestions, sumMax } from '../../lib/evaluation.js'
import { isDecided } from '../../lib/interview.js'
import { UnderTabs } from '../../components/ui/index.js'
import DecisionPanel from '../../components/DecisionPanel.jsx'
import MyEval from './MyEval.jsx'
import PeerEvals from './PeerEvals.jsx'

// 내 평가를 제출해야 다른 탭이 열린다
export default function EvalPanel({ applicant, stage, questions }) {
  const { state, api, session } = useStore()
  const status = applicant.status[stage]
  const decided = isDecided(status)
  const [tab, setTab] = useState(decided ? '결과 결정' : '내 평가') // 평가 보기로 들어오면 결과부터
  const [open, setOpen] = useState({})

  const mine = docEvalOf(state, applicant.id, stage, session.me) || emptyDocEval()
  const peers = session.evaluators.map(id => ({ id, evaluation: docEvalOf(state, applicant.id, stage, id) }))
  const submitted = [mine, ...peers.map(p => p.evaluation)].filter(e => e?.submitted)
  const unlocked = mine.submitted || decided // 결과가 정해졌으면 제출 전에도 볼 수 있다
  const view = unlocked ? tab : '내 평가'

  return (
    <section className="panel side-panel gap-28">
      <UnderTabs
        label="평가"
        tabs={EVAL_TABS}
        value={view}
        onChange={setTab}
        locked={unlocked ? [] : EVAL_TABS.slice(1)}
        lockedHint="내 평가를 제출하면 열려요"
      />
      {view === '내 평가' ? (
        <MyEval applicantId={applicant.id} stage={stage} questions={questions} mine={mine} />
      ) : view === '다른 평가자 평가' ? (
        <PeerEvals
          peers={peers}
          questions={questions}
          open={open}
          onToggle={id => setOpen(o => ({ ...o, [id]: !o[id] }))}
        />
      ) : (
        <DecisionPanel
          stage={stage}
          results={submitted.map(e => shortResult(e.result))}
          options={['합격', '불합격']}
          evaluatorCount={peers.length + 1}
          average={average(submitted.map(e => sumByQuestions(questions, e.scores)))}
          max={sumMax(questions)}
          finalResult={
            decided && (
              <>
                {stage} {status}
              </>
            )
          }
          rejected={status === '불합격'}
          onDecide={pass => api.applicants.decide(applicant.id, stage, pass)}
          onUndo={() => api.applicants.undoDecision(applicant.id, stage)}
        />
      )}
    </section>
  )
}
