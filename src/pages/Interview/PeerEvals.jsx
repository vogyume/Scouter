import { ChevronDown, ChevronUp } from 'lucide-react'
import { useStore } from '../../store/useStore.js'
import { memberName } from '../../lib/members.js'
import { Badge } from '../../components/ui/index.js'
import { resultColor } from '../../lib/evaluation.js'

export default function PeerEvals({ peers, question, open, onToggle }) {
  const { state } = useStore()
  return (
    <div className="card">
      {peers.map(({ id, evaluation }) => {
        return (
          <div key={id} className="accordion-item">
            <button className="acc-head" aria-expanded={!!open[id]} onClick={() => evaluation && onToggle(id)}>
              <span className="r fill text-left">{memberName(state.members, id)}</span>
              {evaluation?.submitted ? (
                <>
                  <Badge color={resultColor(evaluation.result)}>{evaluation.result}</Badge>
                  <span className="m">{evaluation.total} / 100점</span>
                  {open[id] ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </>
              ) : (
                <Badge color="grey">미작성</Badge>
              )}
            </button>
            {open[id] && evaluation && (
              <div className="acc-body">
                <div className="row">
                  <span className="fill c-subtle">점수</span>
                  <span className="m">
                    {evaluation.scores[question.id] ?? '—'} / {question.max || 0}점
                  </span>
                </div>
                <div className="col gap-4">
                  <span className="c-subtle">총평</span>
                  <span className="c-muted lh-16">{evaluation.summary}</span>
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
