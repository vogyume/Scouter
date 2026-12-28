import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Check, Sparkles } from 'lucide-react'
import { useStore } from '../store.jsx'
import { CURRENT_SEMESTER, INTERVIEW_MINS } from '../data/mock.js'
import { addDays, addMins, koDay, weekStart } from '../lib/date.js'
import { isClosed } from '../lib/interview.js'
import { BackLink, Button, Segmented, Select } from '../components/ui.jsx'
import { CalNav, WeekGrid, toEvent } from './Schedules.jsx'

const overlaps = (x, y) => x < addMins(y, INTERVIEW_MINS) && y < addMins(x, INTERVIEW_MINS)

export default function ScheduleCreate() {
  const { state, update, toast } = useStore()
  const [sp] = useSearchParams()
  const open = state.applicants.filter(a => a.status.면접 && !isClosed(state, a)) // 면접이 끝난 지원자는 일정을 바꿀 수 없다
  const target = open.find(a => a.id === sp.get('applicant'))
  const parts = [...new Set(open.map(a => a.part))]
  const [part, setPart] = useState(target?.part ?? parts[0])
  const people = open.filter(a => a.part === part)
  const [sel, setSel] = useState(target?.id ?? people[0]?.id)
  const [draft, setDraft] = useState({}) // 저장 전 변경분: { 지원자: { at, place } }
  const [mode, setMode] = useState('전체')
  const infoOf = a => draft[a.id] ?? { at: a.interviewAt ?? null, place: a.interviewPlace ?? '' }
  const firstDay = id => { const a = open.find(x => x.id === id); const at = a && (infoOf(a).at ?? state.hopes[id]?.[0]); return weekStart(at ? new Date(at) : new Date()) }
  const [start, setStart] = useState(() => firstDay(sel))

  const cur = people.find(a => a.id === sel)
  const info = cur && infoOf(cur)
  const hopes = state.hopes[sel] || []
  const pick = id => { setSel(id); setStart(firstDay(id)) }
  const changeMode = m => {
    setMode(m)
    const end = addDays(start, 7)
    if (m === '희망' && hopes.length && !hopes.some(h => new Date(h) >= start && new Date(h) < end)) setStart(weekStart(new Date(hopes[0]))) // 희망 시간이 있는 주로 이동
  }
  const all = state.applicants.filter(a => a.status.면접).map(a => ({ ...toEvent(a), ...(isClosed(state, a) ? {} : infoOf(a)) })).filter(e => e.at)
  const busy = (at, id, list = all) => list.some(e => e.id !== id && e.part === part && overlaps(e.at, at)) // 같은 파트는 면접관이 겹친다
  const put = (id, v) => setDraft(d => ({ ...d, [id]: { ...infoOf(open.find(a => a.id === id)), ...v } }))
  const place = at => {
    if (!cur) return
    if (busy(at, sel)) return toast('같은 파트의 다른 면접과 시간이 겹쳐요')
    put(sel, { at })
  }
  const auto = () => {
    const taken = [...all], add = {}
    people.filter(a => !infoOf(a).at).forEach(a => {
      const at = (state.hopes[a.id] || []).find(h => !busy(h, a.id, taken))
      if (at) { add[a.id] = { ...infoOf(a), at }; taken.push({ id: a.id, part, at }) }
    })
    const n = Object.keys(add).length
    if (n) { setDraft(d => ({ ...d, ...add })); setStart(weekStart(new Date((add[sel] ?? Object.values(add)[0]).at))) }
    toast(n ? `희망 시간에 맞춰 ${n}명의 일정을 넣었어요. 저장하면 반영돼요` : '새로 넣을 수 있는 일정이 없어요')
  }
  const dirty = Object.entries(draft).some(([id, v]) => { const a = open.find(x => x.id === id); return a && ((a.interviewAt ?? null) !== v.at || (a.interviewPlace ?? '') !== v.place.trim()) })
  const save = () => {
    update(s => Object.entries(draft).forEach(([id, v]) => {
      const a = s.applicants.find(x => x.id === id)
      if (v.at) a.interviewAt = v.at; else delete a.interviewAt
      if (v.place.trim()) a.interviewPlace = v.place.trim(); else delete a.interviewPlace
    }))
    setDraft({}); toast('면접 일정을 저장했어요')
  }

  return (
    <div className="page">
      <div className="page-header" style={{ paddingRight: 0, gap: 8 }}>
        <BackLink to={sp.get('from') === 'applicants' ? '/applicants?tab=면접' : '/schedules'}>뒤로가기</BackLink><span className="spacer" />
        <Button variant="subprimary" disabled={!people.length} onClick={auto}><Sparkles size={16} />자동 생성</Button>
        <Button variant="primary" disabled={!dirty} onClick={save}>저장하기</Button>
      </div>
      <div className="body-row sched-row">
        <div className="sched-side">
          <div className="field"><span className="label">현재 학기</span><span className="h7">20{CURRENT_SEMESTER}</span></div>
          <div className="field"><span className="label">파트</span>
            {parts.length > 1 ? <Select label="파트" value={part} options={parts} onChange={p => { setPart(p); pick(open.find(a => a.part === p).id) }} /> : <span className="h7">{part ?? '—'}</span>}</div>
          <div className="field"><span className="label">지원자 선택</span>
            {people.map(a => <button key={a.id} className={`sched-person ${a.id === sel ? 'sel' : ''}`} aria-pressed={a.id === sel} onClick={() => pick(a.id)}><span className="fill">{a.name}</span>{a.id === sel ? <Check size={16} color="var(--violet-500)" /> : infoOf(a).at && <small>일정 있음</small>}</button>)}
            {!people.length && <span className="b2 c-subtle">일정을 정할 지원자가 없어요</span>}</div>
          {cur && <label className="field"><span className="label">면접 장소</span><input className="input" value={info.place} placeholder="예: 동방" onChange={e => put(sel, { place: e.target.value })} /></label>}
        </div>
        <section className="panel cal-panel fill">
          <div className="row gap-12" style={{ flexWrap: 'wrap' }}>
            <CalNav title={`${koDay(start)} ~ ${koDay(addDays(start, 6))}`} onMove={n => setStart(addDays(start, n * 7))} />
            <span className="spacer" />
            <Segmented value={mode} onChange={changeMode} options={['전체', '희망'].map(v => ({ value: v, label: v }))} />
          </div>
          {mode === '희망' && cur && !hopes.length && <span className="b2 c-subtle">{cur.name} 님이 낸 희망 시간이 없어요</span>}
          <WeekGrid start={start} hopes={hopes} hopeOnly={mode === '희망'} onPick={cur ? place : undefined}
            events={all.map(e => e.id === sel && cur ? { ...e, color: 'var(--violet-500)', hint: '클릭으로 일정 제거' } : { ...e, muted: true })}
            onEvent={e => { if (e.id === sel) put(sel, { at: null }) }} />
        </section>
      </div>
    </div>
  )
}
