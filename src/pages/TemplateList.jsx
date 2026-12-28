import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Trash2 } from 'lucide-react'
import { useStore } from '../store.jsx'
import { Button, IconButton, Modal, SearchField } from '../components/ui.jsx'

export default function TemplateList() {
  const { state, update, toast } = useStore()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [removing, setRemoving] = useState(null) // 삭제를 확인 중인 템플릿
  const rows = state.templates.filter(t => !q || t.name.includes(q))
  return (
    <div className="page mail-page">
      <div className="page-header"><span className="h4">템플릿</span></div>
      <section className="panel" style={{ padding: '24px 20px' }}>
        <div className="row gap-8" style={{ height: 40, marginBottom: 12 }}>
          <SearchField value={q} onChange={setQ} placeholder="템플릿 이름으로 검색" />
          <span className="spacer" />
          <Button variant="primary" onClick={() => nav('/mail/templates/new')}><Plus size={14} />템플릿 생성</Button>
        </div>
        <div className="table-scroll"><table className="table">
          <thead><tr><th className="l">템플릿 목록 · {rows.length}개</th><th className="l">메일 제목</th><th>수정일</th><th /></tr></thead>
          <tbody>
            {rows.map(t => (
              <tr key={t.id} className="click" title="클릭하면 템플릿을 수정해요" onClick={() => nav(`/mail/templates/new?id=${t.id}`)}>
                <td className="l m">{t.name}</td><td className="l c-muted">{t.subject}</td><td>{t.updatedAt}</td>
                <td onClick={e => e.stopPropagation()}><div className="row gap-4" style={{ justifyContent: 'flex-end' }}>
                  <Button size="sm" onClick={() => nav(`/mail/compose?tpl=${t.id}`)}>이 템플릿으로 메일 쓰기</Button>
                  <IconButton label="템플릿 삭제" onClick={() => setRemoving(t)}><Trash2 size={15} /></IconButton>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </section>
      {removing && (
        <Modal title="템플릿을 삭제할까요?" onClose={() => setRemoving(null)} footer={<><Button onClick={() => setRemoving(null)}>취소</Button>
          <Button variant="danger" onClick={() => { update(s => { s.templates = s.templates.filter(x => x.id !== removing.id) }); setRemoving(null); toast('템플릿을 지웠어요') }}>삭제</Button></>}>
          <span className="b1 c-muted">{removing.name} 템플릿을 지우면 되돌릴 수 없어요.</span>
        </Modal>
      )}
    </div>
  )
}
