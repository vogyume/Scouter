import { useStore } from '../store.jsx'
import { Badge } from '../components/ui.jsx'

export default function Members() {
  const { state, session } = useStore()
  return (
    <div className="page">
      <div className="page-header"><span className="h4">멤버</span></div>
      <section className="panel" style={{ padding: '24px 20px' }}>
        <div className="table-scroll"><table className="table">
          <thead><tr><th className="l">멤버 목록 · {state.members.length}명</th><th className="l">파트</th><th className="l">역할</th><th>이메일</th></tr></thead>
          <tbody>
            {state.members.map(m => (
              <tr key={m.id}><td className="l m">{m.name}{m.id === session.me && <span className="cap c-subtle" style={{ marginLeft: 6 }}>나</span>}</td><td className="l">{m.part}</td>
                <td className="l"><Badge color={m.role === '리쿠르팅 매니저' ? 'violet' : 'grey'}>{m.role}</Badge></td><td className="c-muted">{m.email}</td></tr>
            ))}
          </tbody>
        </table></div>
      </section>
    </div>
  )
}
