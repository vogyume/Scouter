import { Fragment, useState } from 'react'
import { PenLine } from 'lucide-react'
import { useStore } from '../store.jsx'
import { Badge, Button, ChipTabs, SearchField } from '../components/ui.jsx'
import TemplatePicker from '../components/TemplatePicker.jsx'

const TABS = ['전체', '예약', '발송', '실패']
const color = s => (s === '실패' ? 'red' : s === '예약' ? 'grey' : 'violet')

export default function MailList() {
  const { state, update, toast } = useStore()
  const [picking, setPicking] = useState(false)
  const [tab, setTab] = useState('전체')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(null)
  const rows = state.sent.filter(m => tab === '전체' || m.status === tab).filter(m => !q || m.subject.includes(q))

  return (
    <div className="page mail-page">
      <div className="page-header"><span className="h4">발송</span></div>
      <ChipTabs tabs={TABS} value={tab} onChange={setTab} />
      <section className="panel" style={{ padding: '24px 20px' }}>
        <div className="row gap-8" style={{ height: 40, marginBottom: 12 }}>
          <SearchField value={q} onChange={setQ} placeholder="제목으로 검색" />
          <span className="spacer" />
          <Button variant="primary" onClick={() => setPicking(true)}><PenLine size={14} />메일 작성</Button>
        </div>
        <div className="table-scroll"><table className="table">
          <thead><tr><th className="l">메일 목록 · {rows.length}건</th><th className="l">받는 사람</th><th>상태</th><th>일시</th><th /></tr></thead>
          <tbody>
            {rows.map(m => (
              <Fragment key={m.id}>
                <tr className="click" onClick={() => setOpen(open === m.id ? null : m.id)}>
                  <td className="l m">{m.subject}</td>
                  <td className="l c-muted">{m.to.slice(0, 3).join(', ')}{m.to.length > 3 && ` 외 ${m.to.length - 3}명`}</td>
                  <td><Badge color={color(m.status)}>{m.status}</Badge></td>
                  <td>{m.at}</td>
                  <td onClick={e => e.stopPropagation()}>
                    {m.status === '예약' && <Button size="sm" onClick={() => { update(s => { s.sent = s.sent.filter(x => x.id !== m.id) }); toast('예약을 취소했어요') }}>예약 취소</Button>}
                    {m.status === '실패' && <Button size="sm" onClick={() => { update(s => { s.sent.find(x => x.id === m.id).status = '발송' }); toast('다시 보냈어요') }}>다시 보내기</Button>}
                  </td>
                </tr>
                {open === m.id && (
                  <tr><td colSpan={5} style={{ background: 'var(--bg-table)', whiteSpace: 'pre-wrap', textAlign: 'left', padding: '16px 20px', lineHeight: 1.7 }}>
                    <div className="b2 c-subtle" style={{ marginBottom: 8 }}>받는 사람 · {m.to.join(', ')}</div>
                    {m.mails?.length > 1 ? m.mails.map((x, i) => <div key={i} style={{ paddingTop: i ? 16 : 0 }}><b className="b2">{x.name} · {x.subject}</b>{'\n'}{x.body}</div>) : m.body}
                  </td></tr>
                )}
              </Fragment>
            ))}
            {rows.length === 0 && <tr><td colSpan={5} style={{ textAlign: 'center', height: 120, color: 'var(--text-subtle)' }}>메일이 없어요</td></tr>}
          </tbody>
        </table></div>
      </section>
      {picking && <TemplatePicker onClose={() => setPicking(false)} />}
    </div>
  )
}
