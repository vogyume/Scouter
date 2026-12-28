import { useNavigate } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { Modal } from './ui.jsx'

// 메일 작성을 누르면 먼저 뜨는 창: 템플릿을 고르거나 빈 메일로 시작한다
export default function TemplatePicker({ onClose }) {
  const { state } = useStore()
  const nav = useNavigate()
  return (
    <Modal title="템플릿 불러오기" width={560} onClose={onClose}>
      <div className="col">
        <button className="modal-item" onClick={() => nav('/mail/compose')}><span className="m c-violet">빈 메일 작성</span>
          <span className="cap c-subtle">템플릿을 고르지 않아도 메일을 작성하고 발송해요. 예약 발송과 숨은참조도 쓸 수 있어요.</span></button>
        <div style={{ height: 1, background: 'var(--line)', margin: '8px 0' }} />
        {state.templates.map(t => (
          <button key={t.id} className="modal-item" onClick={() => nav(`/mail/compose?tpl=${t.id}`)}><span className="m">{t.name}</span>
            <span className="cap c-subtle">{Number(t.updatedAt.slice(5, 7))}월 {Number(t.updatedAt.slice(8, 10))}일</span></button>
        ))}
        {!state.templates.length && <span className="b2 c-subtle" style={{ padding: '12px 0' }}>저장한 템플릿이 없어요</span>}
      </div>
    </Modal>
  )
}
