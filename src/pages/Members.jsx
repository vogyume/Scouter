import { useStore } from '../store/useStore.js'
import PageTitle from '../components/PageTitle.jsx'
import { Badge } from '../components/ui/index.js'

export default function Members() {
  const { state, session } = useStore()
  return (
    <div className="page">
      <div className="page-header">
        <PageTitle title="멤버" />
      </div>
      <section className="panel pad-24">
        <div className="table-scroll">
          <table className="table">
            <thead>
              <tr>
                <th scope="col" className="l">
                  멤버 목록 · {state.members.length}명
                </th>
                <th scope="col" className="l">
                  파트
                </th>
                <th scope="col" className="l">
                  역할
                </th>
                <th scope="col">이메일</th>
              </tr>
            </thead>
            <tbody>
              {state.members.map(m => (
                <tr key={m.id}>
                  <td className="l m">
                    {m.name}
                    {m.id === session.me && <span className="cap c-subtle ml-6">나</span>}
                  </td>
                  <td className="l">{m.part}</td>
                  <td className="l">
                    <Badge color={m.role === '리쿠르팅 매니저' ? 'violet' : 'grey'}>{m.role}</Badge>
                  </td>
                  <td className="c-muted">{m.email}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
