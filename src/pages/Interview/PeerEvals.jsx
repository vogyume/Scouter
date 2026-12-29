import { ChevronDown, ChevronUp } from 'lucide-react'
import { useStore } from '../../store.jsx'
import { memberName } from '../../lib/members.js'
import { Badge, resultColor } from '../../components/ui.jsx'

export default function PeerEvals({ peers, question, open, onToggle }) {
  const { state } = useStore()
  return (
    <div className="card">
      {peers.map(({ id, evaluation: e }) => {
        return (
          <div key={id} className="accordion-item">
            <button className="acc-head" onClick={() => e && onToggle(id)}>
              <span className="r fill" style={{ textAlign: 'left' }}>{memberName(state.members, id)}</span>
              {e?.submitted ? <><Badge color={resultColor(e.result)}>{e.result}</Badge><span className="m">{e.total} / 100점</span>{open[id] ? <ChevronUp size={14} /> : <ChevronDown size={14} />}</> : <Badge color="grey">미작성</Badge>}
            </button>
            {open[id] && e && (
              <div className="acc-body">
                <div className="row"><span className="fill c-subtle">점수</span><span className="m">{e.scores[question.id] ?? '—'} / {question.max || 0}점</span></div>
                <div className="col gap-4"><span className="c-subtle">총평</span><span className="c-muted" style={{ lineHeight: 1.6 }}>{e.summary}</span></div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
