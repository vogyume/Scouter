import { Fragment, useState } from 'react'
import { PenLine } from 'lucide-react'
import { useLoading } from '../store/useLoading.js'
import { useStore } from '../store/useStore.js'
import PageTitle from '../components/PageTitle.jsx'
import { Badge, Button, ChipTabs, EmptyRow, SearchField, Skeleton, SkeletonRows } from '../components/ui/index.js'
import TemplatePicker from '../components/TemplatePicker.jsx'

const TABS = ['전체', '예약', '발송', '실패']
const statusColor = s => (s === '실패' ? 'red' : s === '예약' ? 'grey' : 'violet')

const SUBJECT_WIDTHS = [180, 135, 177, 135]
const TO_WIDTHS = [154, 100, 47, 116]

function MailSkeletons() {
  return (
    <SkeletonRows count={4}>
      {i => (
        <>
          <td className="l">
            <Skeleton width={SUBJECT_WIDTHS[i]} />
          </td>
          <td className="l">
            <Skeleton width={TO_WIDTHS[i]} />
          </td>
          <td>
            <Skeleton width={34} height={24} />
          </td>
          <td>
            <Skeleton width={110} />
          </td>
          <td />
        </>
      )}
    </SkeletonRows>
  )
}

export default function MailList() {
  const { state, api, toast } = useStore()
  const loading = useLoading()
  const [picking, setPicking] = useState(false)
  const [tab, setTab] = useState('전체')
  const [query, setQuery] = useState('')
  const [openId, setOpenId] = useState(null)
  const rows = (loading ? [] : state.sent)
    .filter(m => tab === '전체' || m.status === tab)
    .filter(m => !query || m.subject.includes(query))

  return (
    <div className="page mail-page">
      <div className="page-header">
        <PageTitle title="발송" loading={loading} />
      </div>
      <ChipTabs label="메일 상태" tabs={TABS} value={tab} onChange={setTab} />
      <section className="panel pad-24">
        <div className="row gap-8 list-tools">
          <SearchField value={query} onChange={setQuery} placeholder="제목으로 검색" />
          <span className="spacer" />
          <Button size="md" variant="primary" onClick={() => setPicking(true)}>
            <PenLine size={14} />
            메일 작성
          </Button>
        </div>
        <div className="table-scroll">
          <table className="table">
            <thead>
              <tr>
                <th scope="col" className="l">
                  메일 목록{!loading && ` · ${rows.length}건`}
                </th>
                <th scope="col" className="l">
                  받는 사람
                </th>
                <th scope="col">상태</th>
                <th scope="col">일시</th>
                <th scope="col" aria-label="관리" />
              </tr>
            </thead>
            <tbody>
              {loading && <MailSkeletons />}
              {rows.map(mail => (
                <Fragment key={mail.id}>
                  {/* 키보드로 행을 여는 버튼. 클릭은 행으로 전달된다 */}
                  <tr className="click" onClick={() => setOpenId(openId === mail.id ? null : mail.id)}>
                    <td className="l m">
                      <button className="cell-btn" aria-expanded={openId === mail.id}>
                        {mail.subject}
                      </button>
                    </td>
                    <td className="l c-muted">
                      {mail.to.slice(0, 3).join(', ')}
                      {mail.to.length > 3 && ` 외 ${mail.to.length - 3}명`}
                    </td>
                    <td>
                      <Badge color={statusColor(mail.status)}>{mail.status}</Badge>
                    </td>
                    <td>{mail.at}</td>
                    <td onClick={e => e.stopPropagation()}>
                      {mail.status === '예약' && (
                        <Button
                          size="sm"
                          onClick={() => {
                            api.mails.cancel(mail.id)
                            toast('예약을 취소했어요')
                          }}
                        >
                          예약 취소
                        </Button>
                      )}
                      {mail.status === '실패' && (
                        <Button
                          size="sm"
                          onClick={() => {
                            api.mails.resend(mail.id)
                            toast('다시 보냈어요')
                          }}
                        >
                          다시 보내기
                        </Button>
                      )}
                    </td>
                  </tr>
                  {openId === mail.id && (
                    <tr>
                      <td colSpan={5} className="t-mail">
                        <div className="b2 c-subtle mb-8">받는 사람 · {mail.to.join(', ')}</div>
                        {mail.mails?.length > 1
                          ? mail.mails.map((copy, i) => (
                              <div key={i} className="mail-copy">
                                <b className="b2">
                                  {copy.name} · {copy.subject}
                                </b>
                                {'\n'}
                                {copy.body}
                              </div>
                            ))
                          : mail.body}
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
              {!loading && rows.length === 0 && <EmptyRow colSpan={5}>메일이 없어요</EmptyRow>}
            </tbody>
          </table>
        </div>
      </section>
      {picking && <TemplatePicker onClose={() => setPicking(false)} />}
    </div>
  )
}
