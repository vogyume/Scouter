import { ChevronDown, ChevronUp } from 'lucide-react'
import { useStore } from '../../store/useStore.js'
import { resultColor, shortResult, sumByQuestions, sumMax } from '../../lib/evaluation.js'
import { memberName } from '../../lib/members.js'
import { Badge } from '../../components/ui/index.js'

// 제출한 평가만 펼칠 수 있다
export default function PeerEvals({ peers, questions, open, onToggle }) {
  const { state } = useStore()
  const scored = questions.filter(q => q.max > 0)
  return (
    <div className="card">
      {peers.map(({ id, evaluation }) => {
        const submitted = evaluation?.submitted ? evaluation : null
        return (
          <div key={id} className="accordion-item">
            <button className="acc-head" aria-expanded={!!open[id]} onClick={() => submitted && onToggle(id)}>
              <span className="r fill text-left">{memberName(state.members, id)}</span>
              {submitted ? (
                <>
                  <Badge color={resultColor(submitted.result)}>{shortResult(submitted.result)}</Badge>
                  <span className="m">
                    {sumByQuestions(questions, submitted.scores)} / {sumMax(questions)}점
                  </span>
                  {open[id] ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </>
              ) : (
                <Badge color="grey">미작성</Badge>
              )}
            </button>
            {open[id] && submitted && (
              <div className="acc-body">
                {scored.map((q, i) => (
                  <div key={q.id} className="row">
                    <span className="fill c-subtle">{i + 1}번 문항</span>
                    <span className="m">
                      {submitted.scores[q.id] ?? '—'} / {q.max}점
                    </span>
                  </div>
                ))}
                <div className="col gap-4">
                  <span className="c-subtle">총평</span>
                  <span className="c-muted lh-16">{submitted.summary || '작성한 총평이 없어요'}</span>
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
