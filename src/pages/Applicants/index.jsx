import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ListChecks } from 'lucide-react'
import { useLoading } from '../../store/useLoading.js'
import { useStore } from '../../store/useStore.js'
import PageTitle from '../../components/PageTitle.jsx'
import { getPastApplicants } from '../../api/applicants.js'
import { PARTS, STAGES, STATUS_OPTS } from '../../constants/recruiting.js'
import { filterApplicants } from '../../lib/applicants.js'
import { Button, ChipTabs, EmptyRow, HeaderFilter, Pager, SearchField } from '../../components/ui/index.js'
import ApplicantRow from './ApplicantRow.jsx'
import ApplicantSkeletons from './ApplicantSkeletons.jsx'
import QuestionSetting from './QuestionSetting.jsx'

const PAGE_SIZE = 10

export default function Applicants() {
  const { state, session } = useStore()
  const loading = useLoading()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const stage = STAGES.includes(searchParams.get('tab')) ? searchParams.get('tab') : '서류'
  const isInterview = stage === '면접'
  const [name, setName] = useState('')
  const [status, setStatus] = useState('')
  const [part, setPart] = useState('')
  const [page, setPage] = useState(1)
  const [setting, setSetting] = useState(false)

  // 지난 학기는 Admin만 조회할 수 있다
  const isAdmin = state.role === 'Admin'
  const semester =
    isAdmin && session.semesters.includes(searchParams.get('sem')) ? searchParams.get('sem') : session.semester
  const readOnly = semester !== session.semester

  const rows = useMemo(() => {
    const applicants = readOnly ? getPastApplicants(semester) : state.applicants
    return filterApplicants(state, applicants, { stage, name, part, status })
  }, [state, readOnly, semester, stage, name, status, part])
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const visibleRows = loading ? [] : rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const isFiltered = !!(name || part || status)

  const changeStage = tab => {
    setSearchParams(readOnly ? { tab, sem: semester } : { tab })
    setStatus('')
    setPart('')
    setPage(1)
    setSetting(false)
  }
  // 조건이 바뀌면 첫 쪽으로
  const withReset = setter => value => {
    setter(value)
    setPage(1)
  }

  return (
    <div className="page">
      <div className="page-header">
        <PageTitle title="지원자" loading={loading} />
      </div>
      <div className="col gap-20 applicant-list">
        <ChipTabs label="전형" tabs={STAGES} value={stage} onChange={changeStage} />
        <section className="panel table-panel">
          <div className="search-row">
            <SearchField value={name} onChange={withReset(setName)} />
            {readOnly && <span className="b2 c-subtle nowrap">지난 학기는 조회만 할 수 있어요</span>}
            <span className="spacer" />
            {stage === '서류' && (
              <Button size="md" disabled={readOnly} onClick={() => setSetting(open => !open)}>
                <ListChecks size={14} />
                문항 설정
              </Button>
            )}
            {isInterview && (
              <Button size="md" className="c-muted" disabled={readOnly} onClick={() => navigate('/interview/common')}>
                <ListChecks size={14} />
                공통 질문 설계
              </Button>
            )}
          </div>
          {stage === '서류' && setting && <QuestionSetting onClose={() => setSetting(false)} />}
          <div className="table-scroll">
            <table className="table list-table">
              <colgroup>
                <col className="c-first" />
                <col className="c-m" />
                <col className="c-dept" />
                <col className="c-m" />
                <col className="c-m" />
                <col className="c-a" />
              </colgroup>
              <thead>
                <tr>
                  <th scope="col" className="l">
                    지원자 목록{!loading && ` · ${rows.length}명`}
                  </th>
                  {isInterview ? (
                    <th scope="col">학번</th>
                  ) : (
                    <th scope="col" className="t-part">
                      <HeaderFilter label="지원 파트" options={PARTS} value={part} onChange={withReset(setPart)} />
                    </th>
                  )}
                  <th scope="col">학과</th>
                  {isInterview ? (
                    <th scope="col" className="t-when">
                      면접 일정
                    </th>
                  ) : (
                    <th scope="col">현재 학기</th>
                  )}
                  <th scope="col" className="t-status">
                    <HeaderFilter
                      label="심사 상태"
                      options={STATUS_OPTS[stage]}
                      value={status}
                      onChange={withReset(setStatus)}
                    />
                  </th>
                  <th scope="col" className="t-act">
                    {stage === '인큐베이팅' ? '' : '평가'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading && <ApplicantSkeletons stage={stage} />}
                {visibleRows.map(applicant => (
                  <ApplicantRow key={applicant.id} applicant={applicant} stage={stage} readOnly={readOnly} />
                ))}
                {!loading && visibleRows.length === 0 && (
                  <EmptyRow colSpan={6}>{isFiltered ? '조건에 맞는 지원자가 없어요' : '아직 지원자가 없어요'}</EmptyRow>
                )}
              </tbody>
            </table>
          </div>
          {!loading && <Pager page={page} pages={pageCount} onChange={setPage} />}
        </section>
      </div>
    </div>
  )
}
