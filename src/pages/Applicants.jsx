import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ListChecks } from 'lucide-react'
import { useStore } from '../store.jsx'
import { CURRENT_SEMESTER, ME, PARTS, SEMESTERS, STAGES, STATUS_OPTS, docQuestions, pastApplicants } from '../data/mock.js'
import { shortAt } from '../lib/date.js'
import { isClosed, isDecided, ivStatus } from '../lib/interview.js'
import { Button, ChipTabs, HeaderFilter, Pager, ScoreInput, SearchField, StatusDot } from '../components/ui.jsx'

const PER = 10
// 과제는 제출이 끝난 뒤에만 평가할 수 있다
const TASK_READY = ['제출 완료', '합격', '불합격']

// 서류·과제 행 버튼: 내 평가 제출 전 → 평가하기, 제출 후 → 평가 수정, 결과 확정 → 평가 보기
const evalLabel = (a, stage, state) => {
  if (isDecided(a.status[stage])) return '평가 보기'
  return state.docEvals[stage === '과제' ? `${a.id}_과제` : a.id]?.[ME]?.submitted ? '평가 수정' : '평가하기'
}

// 행 버튼 색: [평가 수정]만 회색, 나머지는 보라. 결과가 정해진 행은 .decided 스타일로 흐려진다
const actVariant = (label, decided) => decided || label === '평가 수정' ? 'secondary' : 'subprimary'

// 면접 행 버튼: 질문지 저장 전 → 질문지 설계, 저장 후 → 면접 진행, 면접 종료 후 → 면접 평가, 내 평가 제출 후 → 평가 수정, 결과 확정 → 평가 보기
export function interviewAction(a, state) {
  const s = a.status.면접
  if (isDecided(s)) return { label: '평가 보기', to: `/applicants/${a.id}/interview` }
  if (state.records[a.id]?.evals?.[ME]?.submitted) return { label: '평가 수정', to: `/applicants/${a.id}/interview` }
  if (state.records[a.id]?.ended) return { label: '면접 평가', to: `/applicants/${a.id}/interview` }
  if (state.questionnaireSaved[a.id] || state.records[a.id]) return { label: '면접 진행', to: `/applicants/${a.id}/interview` }
  return { label: '질문지 설계', to: `/applicants/${a.id}/questionnaire` }
}

// 서류 문항 배점 설정 (파트 전체 지원자에게 적용)
function QuestionSetting({ onClose }) {
  const { state, update, toast } = useStore()
  const [draft, setDraft] = useState(state.docMax)
  const total = Object.values(draft).reduce((s, v) => s + (Number(v) || 0), 0)
  return (
    <div className="card col gap-12" style={{ padding: 16 }}>
      <div className="row gap-8"><span className="b1 sb fill">문항 설정</span><span className="cap c-subtle">서류 문항별 배점이에요. 이 파트 지원자 전체에 적용돼요.</span></div>
      <div className="col" style={{ background: 'var(--bg-table)', borderRadius: 'var(--r-md)', padding: '4px 16px' }}>
        {docQuestions.map((q, i) => (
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
        <Button size="sm" variant="primary" onClick={() => { update(s => { s.docMax = Object.fromEntries(Object.entries(draft).map(([k, v]) => [k, Number(v) || 0])) }); toast('문항 배점을 저장했어요'); onClose() }}>저장</Button>
      </div>
    </div>
  )
}

export default function Applicants() {
  const { state } = useStore()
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
  const sem = isAdmin && SEMESTERS.includes(sp.get('sem')) ? sp.get('sem') : CURRENT_SEMESTER
  const readOnly = sem !== CURRENT_SEMESTER
  const statusOf = (a, t) => t === '면접' ? ivStatus(state, a) : a.status[t]

  const rows = useMemo(() => (readOnly ? pastApplicants[sem] : state.applicants)
    .filter(a => a.status[tab])
    .filter(a => !q || a.name.includes(q))
    .filter(a => tab === '면접' || !part || a.part === part)
    .filter(a => !status || (tab === '면접' ? ivStatus(state, a) : a.status[tab]) === status)
    .sort((x, y) => isDecided(x.status[tab]) - isDecided(y.status[tab])), [ // 결과가 정해진 지원자는 맨 아래로
    state, readOnly, sem, tab, q, status, part])
  const pages = Math.max(1, Math.ceil(rows.length / PER))
  const view = rows.slice((page - 1) * PER, page * PER)

  const setTab = t => { setSp(readOnly ? { tab: t, sem } : { tab: t }); setStatus(''); setPart(''); setPage(1); setSetting(false) }
  const open = a => {
    if (readOnly) return
    if (tab === '과제' && !TASK_READY.includes(a.status.과제)) return
    if (tab === '서류' || tab === '과제') return nav(`/applicants/${a.id}/eval/${tab}`)
    if (tab === '면접') { const act = interviewAction(a, state); nav(act.to) }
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
                  const act = tab === '면접' ? interviewAction(a, state) : null
                  const taskLocked = tab === '과제' && !TASK_READY.includes(a.status.과제)
                  const decided = isDecided(a.status[tab])
                  const label = act?.label ?? evalLabel(a, tab, state)
                  return (
                    <tr key={a.id} className={`${tab !== '인큐베이팅' && !taskLocked && !readOnly ? 'click' : ''} ${decided ? 'decided' : ''}`} onClick={() => open(a)}>
                      <td className="l t-name">{a.name}</td>
                      {tab === '면접' ? <td>{a.studentId}</td> : <td className="t-part">{a.part}</td>}<td>{a.dept}</td>
                      {tab === '면접' ? (a.interviewAt || readOnly || isClosed(state, a) ? <td className="t-when">{a.interviewAt ? shortAt(a.interviewAt) : '—'}</td>
                        : <td className="t-when btn-cell" onClick={e => e.stopPropagation()}><Button size="sm" onClick={() => nav(`/schedules/new?applicant=${a.id}&from=applicants`)}>일정 확정</Button></td>)
                        : <td>{a.semester}</td>}
                      <td className="t-status"><StatusDot status={statusOf(a, tab)} plain={decided} /></td>
                      <td className="t-act" onClick={e => e.stopPropagation()}>
                        {(tab === '서류' || tab === '과제') && <Button size="sm" variant={actVariant(label, decided)} disabled={taskLocked || readOnly} onClick={() => open(a)}>{label}</Button>}
                        {act && <Button size="sm" variant={actVariant(label, decided)} disabled={readOnly} onClick={() => nav(act.to)}>{label}</Button>}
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
