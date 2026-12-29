import { Fragment, useState } from 'react'
import { PenLine } from 'lucide-react'
import { useStore } from '../store.jsx'
import PageTitle from '../components/PageTitle.jsx'
import { Badge, Button, ChipTabs, SearchField } from '../components/ui.jsx'
import TemplatePicker from '../components/TemplatePicker.jsx'

const TABS = ['전체', '예약', '발송', '실패']
const color = s => (s === '실패' ? 'red' : s === '예약' ? 'grey' : 'violet')

export default function MailList() {
  const { state, api, toast } = useStore()
  const [picking, setPicking] = useState(false)
  const [tab, setTab] = useState('전체')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(null)
  const rows = state.sent.filter(m => tab === '전체' || m.status === tab).filter(m => !q || m.subject.includes(q))

  return (
    <div className="page mail-page">
      <div className="page-header"><PageTitle title="발송" /></div>
      <ChipTabs tabs={TABS} value={tab} onChange={setTab} />
      <section className="panel pad-24">
        <div className="row gap-8 list-tools">
          <SearchField value={q} onChange={setQ} placeholder="제목으로 검색" />
          <span className="spacer" />
          <Button variant="primary" onClick={() => setPicking(true)}><PenLine size={14} />메일 작성</Button>
        </div>
        <div className="table-scroll"><table className="table">
          <thead><tr><th scope="col" className="l">메일 목록 · {rows.length}건</th><th scope="col" className="l">받는 사람</th><th scope="col">상태</th><th scope="col">일시</th><th scope="col" aria-label="관리" /></tr></thead>
          <tbody>
            {rows.map(m => (
              <Fragment key={m.id}>
                {/* 키보드로는 제목 버튼이 눌리고, 그 클릭이 행으로 전달되어 열린다 */}
                <tr className="click" onClick={() => setOpen(open === m.id ? null : m.id)}>
                  <td className="l m"><button className="cell-btn" aria-expanded={open === m.id}>{m.subject}</button></td>
                  <td className="l c-muted">{m.to.slice(0, 3).join(', ')}{m.to.length > 3 && ` 외 ${m.to.length - 3}명`}</td>
                  <td><Badge color={color(m.status)}>{m.status}</Badge></td>
                  <td>{m.at}</td>
                  <td onClick={e => e.stopPropagation()}>
                    {m.status === '예약' && <Button size="sm" onClick={() => { api.mails.cancel(m.id); toast('예약을 취소했어요') }}>예약 취소</Button>}
                    {m.status === '실패' && <Button size="sm" onClick={() => { api.mails.resend(m.id); toast('다시 보냈어요') }}>다시 보내기</Button>}
                  </td>
                </tr>
                {open === m.id && (
                  <tr><td colSpan={5} className="t-mail">
                    <div className="b2 c-subtle mb-8">받는 사람 · {m.to.join(', ')}</div>
                    {m.mails?.length > 1 ? m.mails.map((x, i) => <div key={i} className="mail-copy"><b className="b2">{x.name} · {x.subject}</b>{'\n'}{x.body}</div>) : m.body}
                  </td></tr>
                )}
              </Fragment>
            ))}
            {rows.length === 0 && <tr><td colSpan={5} className="t-empty">메일이 없어요</td></tr>}
          </tbody>
        </table></div>
      </section>
      {picking && <TemplatePicker onClose={() => setPicking(false)} />}
    </div>
  )
}
