import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ListChecks } from 'lucide-react'
import { useStore } from '../store.jsx'
import { getPastApplicants } from '../api/applicants.js'
import { getQuestions } from '../api/forms.js'
import { PARTS, STAGES, STATUS_OPTS, TASK_READY } from '../constants/recruiting.js'
import { actionVariant, filterApplicants, rowAction, statusOf } from '../lib/applicants.js'
import { shortAt } from '../lib/date.js'
import { sumScores } from '../lib/evaluation.js'
import { isClosed, isDecided } from '../lib/interview.js'
import { Button, ChipTabs, HeaderFilter, Pager, ScoreInput, SearchField, StatusDot } from '../components/ui.jsx'

const PER = 10

// 서류 문항 배점 설정 (파트 전체 지원자에게 적용)
function QuestionSetting({ onClose }) {
  const { state, api, toast } = useStore()
  const [draft, setDraft] = useState(state.docMax)
  const total = sumScores(draft)
  return (
    <div className="card col gap-12" style={{ padding: 16 }}>
      <div className="row gap-8"><span className="b1 sb fill">문항 설정</span><span className="cap c-subtle">서류 문항별 배점이에요. 이 파트 지원자 전체에 적용돼요.</span></div>
      <div className="col" style={{ background: 'var(--bg-table)', borderRadius: 'var(--r-md)', padding: '4px 16px' }}>
        {getQuestions(state, '서류').map((q, i) => (
          <div key={q.id} className="row gap-16 b2" style={{ minHeight: 44 }}>
            <span className="fill">{i + 1}. {q.title}</span>
            <span className="row gap-6 c-subtle"><ScoreInput value={draft[q.id]} max={100} onChange={v => setDraft(d => ({ ...d, [q.id]: v }))} />점</span>
          </div>
        ))}
        <div style={{ height: 1, background: 'var(--line)' }} />
        <div className="row b2" style={{ height: 44 }}><span className="fill sb">합계</span><b className="c-violet">{total}점</b></div>
      </div>
      <div className="row gap-8" style={{ justifyContent: 'flex-end' }}>
        <Button size="sm" variant="transparent" onClick={onClose}>취소</Button>
        <Button size="sm" variant="primary" onClick={() => { api.applicants.saveDocMax(draft); toast('문항 배점을 저장했어요'); onClose() }}>저장</Button>
      </div>
    </div>
  )
}

export default function Applicants() {
  const { state, session } = useStore()
  const nav = useNavigate()
  const [sp, setSp] = useSearchParams()
  const tab = STAGES.includes(sp.get('tab')) ? sp.get('tab') : '서류'
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [part, setPart] = useState('')
  const [page, setPage] = useState(1)
  const [setting, setSetting] = useState(false)

  // 지난 학기는 Admin만, 조회만 할 수 있다
  const isAdmin = state.role === 'Admin'
  const sem = isAdmin && session.semesters.includes(sp.get('sem')) ? sp.get('sem') : session.semester
  const readOnly = sem !== session.semester

  const rows = useMemo(() => filterApplicants(state, readOnly ? getPastApplicants(sem) : state.applicants, { stage: tab, name: q, part, status }),
    [state, readOnly, sem, tab, q, status, part])
  const pages = Math.max(1, Math.ceil(rows.length / PER))
  const view = rows.slice((page - 1) * PER, page * PER)

  const setTab = t => { setSp(readOnly ? { tab: t, sem } : { tab: t }); setStatus(''); setPart(''); setPage(1); setSetting(false) }
  const open = a => {
    if (readOnly || tab === '인큐베이팅' || (tab === '과제' && !TASK_READY.includes(a.status.과제))) return
    nav(rowAction(state, a, tab, session.me).to)
  }

  return (
    <div className="page">
      <div className="page-header"><span className="h4">지원자</span></div>
      <div className="col gap-20">
        <ChipTabs tabs={STAGES} value={tab} onChange={setTab} />
        <section className="panel table-panel">
          <div className="search-row">
            <SearchField value={q} onChange={v => { setQ(v); setPage(1) }} />
            {readOnly && <span className="b2 c-subtle nowrap">지난 학기는 조회만 할 수 있어요</span>}
            <span className="spacer" />
            {tab === '서류' && <Button size="md" disabled={readOnly} onClick={() => setSetting(o => !o)}><ListChecks size={14} />문항 설정</Button>}
            {tab === '면접' && <Button size="md" disabled={readOnly} onClick={() => nav('/interview/common')}><ListChecks size={14} />공통 질문 설계</Button>}
          </div>
          {tab === '서류' && setting && <QuestionSetting onClose={() => setSetting(false)} />}
          <div className="table-scroll">
            <table className="table list-table">
              <colgroup>
                <col className="c-first" /><col className="c-m" /><col className="c-dept" /><col className="c-m" /><col className="c-m" /><col className="c-a" />
              </colgroup>
              <thead>
                <tr>
                  <th className="l">지원자 목록 · {rows.length}명</th>
                  {tab === '면접' ? <th>학번</th> : <th className="t-part"><HeaderFilter label="지원 파트" options={PARTS} value={part} onChange={v => { setPart(v); setPage(1) }} /></th>}
                  <th>학과</th>
                  {tab === '면접' ? <th className="t-when">면접 일정</th> : <th>현재 학기</th>}
                  <th className="t-status"><HeaderFilter label="심사 상태" options={STATUS_OPTS[tab]} value={status} onChange={v => { setStatus(v); setPage(1) }} /></th>
                  <th className="t-act">{tab === '인큐베이팅' ? '' : '평가'}</th>
                </tr>
              </thead>
              <tbody>
                {view.map(a => {
                  const { label } = rowAction(state, a, tab, session.me)
                  const taskLocked = tab === '과제' && !TASK_READY.includes(a.status.과제)
                  const decided = isDecided(a.status[tab])
                  return (
                    <tr key={a.id} className={`${tab !== '인큐베이팅' && !taskLocked && !readOnly ? 'click' : ''} ${decided ? 'decided' : ''}`} onClick={() => open(a)}>
                      <td className="l t-name">{a.name}</td>
                      {tab === '면접' ? <td>{a.studentId}</td> : <td className="t-part">{a.part}</td>}<td>{a.dept}</td>
                      {tab === '면접' ? (a.interviewAt || readOnly || isClosed(state, a) ? <td className="t-when">{a.interviewAt ? shortAt(a.interviewAt) : '—'}</td>
                        : <td className="t-when btn-cell" onClick={e => e.stopPropagation()}><Button size="sm" onClick={() => nav(`/schedules/new?applicant=${a.id}&from=applicants`)}>일정 확정</Button></td>)
                        : <td>{a.semester}</td>}
                      <td className="t-status"><StatusDot status={statusOf(state, a, tab)} plain={decided} /></td>
                      <td className="t-act" onClick={e => e.stopPropagation()}>
                        {tab !== '인큐베이팅' && <Button size="sm" variant={actionVariant(label, decided)} disabled={taskLocked || readOnly} onClick={() => open(a)}>{label}</Button>}
                      </td>
                    </tr>
                  )
                })}
                {view.length === 0 && <tr><td colSpan={6} style={{ textAlign: 'center', height: 120, color: 'var(--text-subtle)' }}>조건에 맞는 지원자가 없어요</td></tr>}
              </tbody>
            </table>
          </div>
          <Pager page={page} pages={pages} onChange={setPage} />
        </section>
      </div>
    </div>
  )
}
