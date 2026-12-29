import { Plus } from 'lucide-react'
import { useStore } from '../../store/useStore.js'
import { Button } from '../../components/ui/index.js'
import QuestionCard from '../../components/QuestionCard.jsx'
import SortableList from '../../components/SortableList.jsx'

export default function PartQuestions({ questions, locked }) {
  const { api } = useStore()
  return (
    <div className="col gap-12">
      <SortableList
        items={questions}
        canDrag={() => !locked}
        onMove={api.commonQuestions.movePart}
        render={(question, _, { handle, dragging }) => (
          <QuestionCard
            question={question}
            readOnly={locked}
            handle={handle}
            dragging={dragging}
            onChange={api.commonQuestions.updatePart}
            onRemove={locked ? undefined : () => api.commonQuestions.removePart(question.id)}
          />
        )}
      />
      {!locked && (
        <Button block onClick={() => api.commonQuestions.addPart()}>
          <Plus size={14} />
          디자인 공통 질문 추가
        </Button>
      )}
    </div>
  )
}
