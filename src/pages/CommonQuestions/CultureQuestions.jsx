import { useStore } from '../../store/useStore.js'
import { ScoreInput } from '../../components/ui/index.js'

export default function CultureQuestions({ questions, locked }) {
  const { api } = useStore()
  return (
    <div className="col gap-12">
      {questions.map(question => (
        <div key={question.id} className={`card pick-card ${question.on ? 'on' : ''}`}>
          <div className="row gap-12">
            <label className="row gap-12 fill pick-label">
              <input
                type="checkbox"
                checked={!!question.on}
                disabled={locked}
                onChange={e => api.commonQuestions.pickCulture(question.id, e.target.checked)}
              />
              <span>{question.text}</span>
            </label>
            <span className="row gap-8 b2 c-muted no-shrink">
              <ScoreInput
                label="배점"
                value={question.on ? question.max : 0}
                max={100}
                disabled={locked || !question.on}
                onChange={score => api.commonQuestions.setCultureMax(question.id, score)}
              />
              점
            </span>
          </div>
          <div className="tag-row">
            {(question.tags || []).map(tag => (
              <span key={tag} className="tag">
                {tag}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
