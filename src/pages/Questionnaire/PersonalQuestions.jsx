import { useNavigate } from 'react-router-dom'
import { useStore } from '../../store/useStore.js'
import { sumMax } from '../../lib/evaluation.js'
import { Button } from '../../components/ui/index.js'
import QuestionCard from '../../components/QuestionCard.jsx'
import SortableList from '../../components/SortableList.jsx'

export default function PersonalQuestions({ applicantId, draft, onDraft }) {
  const { state, api, toast } = useStore()
  const navigate = useNavigate()
  const questions = state.personal[applicantId] || []
  const budget = state.scoring.personal
  const used = sumMax(questions)
  const over = used > budget

  const add = () => {
    if (!draft.trim()) return
    api.questionnaires.add(applicantId, draft.trim())
    onDraft('')
  }
  const save = () => {
    api.questionnaires.save(applicantId)
    toast('질문지를 저장했어요')
  }

  return (
    <section className="panel side-panel gap-12">
      <div className="col gap-12">
        <SortableList
          items={questions}
          onMove={(from, to) => api.questionnaires.move(applicantId, from, to)}
          render={(question, _, { handle, dragging }) => (
            <QuestionCard
              question={question}
              over={over}
              handle={handle}
              dragging={dragging}
              onChange={next => api.questionnaires.update(applicantId, next)}
              onRemove={() => api.questionnaires.remove(applicantId, question.id)}
            />
          )}
        />
        <input
          className="input"
          aria-label="개인 질문 추가"
          value={draft}
          placeholder="질문을 입력하고 Enter로 추가"
          onChange={e => onDraft(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) add()
          }}
        />
      </div>
      <div className="sticky-bottom col gap-12">
        <div className="row b2">
          <span className="fill m">개인 질문 배점</span>
          <b className={over ? 'c-red' : 'c-violet'}>
            {used} / {budget}점
          </b>
        </div>
        {over && <span className="cap c-red">배점이 {used - budget}점 넘었어요. 질문 배점을 줄여주세요.</span>}
        <Button block variant="primary" disabled={over || questions.length === 0} onClick={save}>
          {state.questionnaireSaved[applicantId] ? '저장됨 · 질문지 저장' : '질문지 저장'}
        </Button>
        <Button
          block
          variant="subprimary"
          disabled={over || questions.length === 0}
          onClick={() => {
            save()
            navigate(`/applicants/${applicantId}/interview`)
          }}
        >
          저장하고 면접 진행
        </Button>
      </div>
    </section>
  )
}
