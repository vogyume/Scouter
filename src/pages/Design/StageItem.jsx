import { Plus, Trash2, X } from 'lucide-react'
import { Badge, Button, IconButton } from '../../components/ui/index.js'

// onEdit(fn): fn이 평가항목 임시본을 직접 수정한다
export default function StageItem({ item, index, onEdit, onRemove }) {
  return (
    <div className="card col gap-16 p-16">
      <div className="row gap-8">
        <Badge className="num">{index + 1}</Badge>
        <h3 className="b2 sb fill">평가항목 {index + 1}</h3>
        <IconButton label="평가항목 삭제" onClick={onRemove}>
          <Trash2 size={16} />
        </IconButton>
      </div>
      <div className="row gap-16 item-fields items-start">
        <label className="field item-name">
          <span className="label">항목 이름</span>
          <input
            className="input"
            value={item.name}
            placeholder="예: 문제 정의 경험"
            onChange={e =>
              onEdit(draft => {
                draft.name = e.target.value
              })
            }
          />
        </label>
        <label className="field fill">
          <span className="label">판단 기준</span>
          <input
            className="input"
            value={item.criteria}
            placeholder="무엇을 보고 판단하나요?"
            onChange={e =>
              onEdit(draft => {
                draft.criteria = e.target.value
              })
            }
          />
        </label>
      </div>
      <div className="q-box">
        <span className="cap m c-subtle">질문 {item.questions.length}개</span>
        {item.questions.map((question, i) => (
          <div key={i} className="row gap-8">
            <span className="b2 sb c-subtle q-no">Q{i + 1}</span>
            <input
              className="input fill"
              aria-label={`질문 ${i + 1}`}
              value={question}
              placeholder="질문을 입력하세요"
              onChange={e =>
                onEdit(draft => {
                  draft.questions[i] = e.target.value
                })
              }
            />
            <IconButton
              label="질문 삭제"
              onClick={() =>
                onEdit(draft => {
                  draft.questions.splice(i, 1)
                })
              }
            >
              <X size={16} />
            </IconButton>
          </div>
        ))}
        <div>
          <Button
            size="sm"
            variant="transparent"
            onClick={() =>
              onEdit(draft => {
                draft.questions.push('')
              })
            }
          >
            <Plus size={14} />
            질문 추가
          </Button>
        </div>
      </div>
    </div>
  )
}
