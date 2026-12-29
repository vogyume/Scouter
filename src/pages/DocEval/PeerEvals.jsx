import { ChevronDown, ChevronUp } from 'lucide-react'
import { useStore } from '../../store.jsx'
import { shortResult, sumByQuestions, sumMax } from '../../lib/evaluation.js'
import { memberName } from '../../lib/members.js'
import { Badge, resultColor } from '../../components/ui.jsx'

// 다른 평가자 평가. 제출한 평가만 펼쳐 볼 수 있다
export default function PeerEvals({ peers, questions, open, onToggle }) {
  const { state } = useStore()
  const scored = questions.filter(q => q.max > 0)
  return (
    <div className="card">
      {peers.map(({ id, evaluation }) => {
        const e = evaluation?.submitted ? evaluation : null
        return (
          <div key={id} className="accordion-item">
            <button className="acc-head" onClick={() => e && onToggle(id)}>
              <span className="r fill" style={{ textAlign: 'left' }}>{memberName(state.members, id)}</span>
              {e ? <><Badge color={resultColor(e.result)}>{shortResult(e.result)}</Badge><span className="m">{sumByQuestions(questions, e.scores)} / {sumMax(questions)}점</span>{open[id] ? <ChevronUp size={14} /> : <ChevronDown size={14} />}</> : <Badge color="grey">미작성</Badge>}
            </button>
            {open[id] && e && (
              <div className="acc-body">
                {scored.map((q, i) => <div key={q.id} className="row"><span className="fill c-subtle">{i + 1}번 문항</span><span className="m">{e.scores[q.id] ?? '—'} / {q.max}점</span></div>)}
                <div className="col gap-4"><span className="c-subtle">총평</span><span className="c-muted" style={{ lineHeight: 1.6 }}>{e.summary || '작성한 총평이 없어요'}</span></div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
