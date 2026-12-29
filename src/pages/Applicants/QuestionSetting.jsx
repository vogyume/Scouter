import { useState } from 'react'
import { useStore } from '../../store/useStore.js'
import { getQuestions } from '../../api/forms.js'
import { sumScores } from '../../lib/evaluation.js'
import { Button, ScoreInput } from '../../components/ui/index.js'

// 서류 문항 배점 설정 (파트 공통)
export default function QuestionSetting({ onClose }) {
  const { state, api, toast } = useStore()
  const [draft, setDraft] = useState(state.docMax)
  const save = () => {
    api.applicants.saveDocMax(draft)
    toast('문항 배점을 저장했어요')
    onClose()
  }
  return (
    <div className="card col gap-12 p-16">
      <div className="row gap-8">
        <h2 className="b1 sb fill">문항 설정</h2>
        <span className="cap c-subtle">서류 문항별 배점이에요. 이 파트 지원자 전체에 적용돼요.</span>
      </div>
      <div className="col score-table">
        {getQuestions(state, '서류').map((question, i) => (
          <div key={question.id} className="row gap-16 b2 min-h-44">
            <span className="fill">
              {i + 1}. {question.title}
            </span>
            <span className="row gap-6 c-subtle">
              <ScoreInput
                label={`${question.title} 배점`}
                value={draft[question.id]}
                max={100}
                onChange={score => setDraft(prev => ({ ...prev, [question.id]: score }))}
              />
              점
            </span>
          </div>
        ))}
        <div className="hr" />
        <div className="row b2 h-44">
          <span className="fill sb">합계</span>
          <b className="c-violet">{sumScores(draft)}점</b>
        </div>
      </div>
      <div className="row gap-8 end">
        <Button size="sm" variant="transparent" onClick={onClose}>
          취소
        </Button>
        <Button size="sm" variant="primary" onClick={save}>
          저장
        </Button>
      </div>
    </div>
  )
}
