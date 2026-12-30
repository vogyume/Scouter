import { useLoading } from '../store/useLoading.js'
import { useStore } from '../store/useStore.js'
import PageTitle from '../components/PageTitle.jsx'
import { Badge, Skeleton, SkeletonRows } from '../components/ui/index.js'

const PART_WIDTHS = [90, 90, 90, 90, 42, 20]

function MemberSkeletons() {
  return (
    <SkeletonRows count={6}>
      {i => (
        <>
          <td className="l">
            <Skeleton width={40} />
          </td>
          <td className="l">
            <Skeleton width={PART_WIDTHS[i]} />
          </td>
          <td className="l">
            <Skeleton width={i === 0 ? 86 : 40} height={24} />
          </td>
          <td>
            <Skeleton width={148} />
          </td>
        </>
      )}
    </SkeletonRows>
  )
}

export default function Members() {
  const { state, session } = useStore()
  const loading = useLoading()
  const members = loading ? [] : state.members
  return (
    <div className="page">
      <div className="page-header">
        <PageTitle title="멤버" loading={loading} />
      </div>
      <section className="panel pad-24">
        <div className="table-scroll">
          <table className="table">
            <thead>
              <tr>
                <th scope="col" className="l">
                  멤버 목록{!loading && ` · ${members.length}명`}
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
              {loading && <MemberSkeletons />}
              {members.map(m => (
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
