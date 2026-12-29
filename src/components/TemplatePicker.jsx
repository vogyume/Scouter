import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { Modal } from './ui/index.js'

// 메일 작성 전 템플릿 선택 창
export default function TemplatePicker({ onClose }) {
  const { state } = useStore()
  const navigate = useNavigate()
  return (
    <Modal title="템플릿 불러오기" width={560} onClose={onClose}>
      <div className="col">
        <button className="modal-item" onClick={() => navigate('/mail/compose')}>
          <span className="m c-violet">빈 메일 작성</span>
          <span className="cap c-subtle">
            템플릿을 고르지 않아도 메일을 작성하고 발송해요. 예약 발송과 숨은참조도 쓸 수 있어요.
          </span>
        </button>
        <div className="hr my-8" />
        {state.templates.map(template => (
          <button key={template.id} className="modal-item" onClick={() => navigate(`/mail/compose?tpl=${template.id}`)}>
            <span className="m">{template.name}</span>
            <span className="cap c-subtle">
              {Number(template.updatedAt.slice(5, 7))}월 {Number(template.updatedAt.slice(8, 10))}일
            </span>
          </button>
        ))}
        {!state.templates.length && <span className="b2 c-subtle py-12">저장한 템플릿이 없어요</span>}
      </div>
    </Modal>
  )
}
