import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Check, Sparkles } from 'lucide-react'
import { useStore } from '../store.jsx'
import PageTitle from '../components/PageTitle.jsx'
import { addDays, koDay, weekStart } from '../lib/date.js'
import { isClosed } from '../lib/interview.js'
import { autoAssign, isBusy, toEvent } from '../lib/schedule.js'
import { BackLink, Button, Segmented, Select } from '../components/ui.jsx'
import { CalNav, WeekGrid } from '../components/Calendar.jsx'

export default function ScheduleCreate() {
  const { state, api, session, toast } = useStore()
  const [searchParams] = useSearchParams()
  // 면접이 끝난 지원자는 일정을 바꿀 수 없다
  const candidates = state.applicants.filter(a => a.status.면접 && !isClosed(state, a))
  const findCandidate = id => candidates.find(a => a.id === id)
  const target = findCandidate(searchParams.get('applicant'))
  const parts = [...new Set(candidates.map(a => a.part))]
  const [part, setPart] = useState(target?.part ?? parts[0])
  const people = candidates.filter(a => a.part === part)
  const [selectedId, setSelectedId] = useState(target?.id ?? people[0]?.id)
  const [draft, setDraft] = useState({}) // 저장 전 변경분: { 지원자: { at, place } }
  const [mode, setMode] = useState('전체')
  const infoOf = a => draft[a.id] ?? { at: a.interviewAt ?? null, place: a.interviewPlace ?? '' }
  const firstDay = id => {
    const applicant = findCandidate(id)
    const at = applicant && (infoOf(applicant).at ?? state.hopes[id]?.[0])
    return weekStart(at ? new Date(at) : new Date())
  }
  const [start, setStart] = useState(() => firstDay(selectedId))

  const selected = people.find(a => a.id === selectedId)
  const selectedInfo = selected && infoOf(selected)
  const hopes = state.hopes[selectedId] || []
  const selectApplicant = id => {
    setSelectedId(id)
    setStart(firstDay(id))
  }
  const changeMode = next => {
    setMode(next)
    // 이번 주에 희망 시간이 없으면 있는 주로 이동
    const end = addDays(start, 7)
    const hasHope = hopes.some(h => new Date(h) >= start && new Date(h) < end)
    if (next === '희망' && hopes.length && !hasHope) setStart(weekStart(new Date(hopes[0])))
  }
  const events = state.applicants
    .filter(a => a.status.면접)
    .map(a => ({ ...toEvent(a), ...(isClosed(state, a) ? {} : infoOf(a)) }))
    .filter(e => e.at)
  const updateDraft = (id, v) => setDraft(d => ({ ...d, [id]: { ...infoOf(findCandidate(id)), ...v } }))
  const placeAt = at => {
    if (!selected) return
    if (isBusy(events, part, at, selectedId)) return toast('같은 파트의 다른 면접과 시간이 겹쳐요')
    updateDraft(selectedId, { at })
  }
  const assignAll = () => {
    const found = autoAssign(
      people.filter(a => !infoOf(a).at),
      events,
      state.hopes,
      part,
    )
    const added = Object.fromEntries(
      Object.entries(found).map(([id, at]) => [id, { ...infoOf(findCandidate(id)), at }]),
    )
    const count = Object.keys(added).length
    if (count) {
      setDraft(d => ({ ...d, ...added }))
      setStart(weekStart(new Date((added[selectedId] ?? Object.values(added)[0]).at)))
    }
    toast(
      count ? `희망 시간에 맞춰 ${count}명의 일정을 넣었어요. 저장하면 반영돼요` : '새로 넣을 수 있는 일정이 없어요',
    )
  }
  const dirty = Object.entries(draft).some(([id, v]) => {
    const applicant = findCandidate(id)
    return (
      applicant && ((applicant.interviewAt ?? null) !== v.at || (applicant.interviewPlace ?? '') !== v.place.trim())
    )
  })
  const save = () => {
    api.schedules.save(draft)
    setDraft({})
    toast('면접 일정을 저장했어요')
  }

  return (
    <div className="page">
      <div className="page-header flush gap-8">
        <PageTitle hidden title="면접 일정 생성" />
        <BackLink to={searchParams.get('from') === 'applicants' ? '/applicants?tab=면접' : '/schedules'}>
          뒤로가기
        </BackLink>
        <span className="spacer" />
        <Button variant="subprimary" disabled={!people.length} onClick={assignAll}>
          <Sparkles size={16} />
          자동 생성
        </Button>
        <Button variant="primary" disabled={!dirty} onClick={save}>
          저장하기
        </Button>
      </div>
      <div className="body-row sched-row">
        <div className="sched-side">
          <div className="field">
            <span className="label">현재 학기</span>
            <span className="h7">20{session.semester}</span>
          </div>
          <div className="field">
            <span className="label">파트</span>
            {parts.length > 1 ? (
              <Select
                label="파트"
                value={part}
                options={parts}
                onChange={p => {
                  setPart(p)
                  selectApplicant(candidates.find(a => a.part === p).id)
                }}
              />
            ) : (
              <span className="h7">{part ?? '—'}</span>
            )}
          </div>
          <div className="field">
            <span className="label">지원자 선택</span>
            {people.map(a => (
              <button
                key={a.id}
                className={`sched-person ${a.id === selectedId ? 'sel' : ''}`}
                aria-pressed={a.id === selectedId}
                onClick={() => selectApplicant(a.id)}
              >
                <span className="fill">{a.name}</span>
                {a.id === selectedId ? (
                  <Check size={16} color="var(--violet-500)" />
                ) : (
                  infoOf(a).at && <small>일정 있음</small>
                )}
              </button>
            ))}
            {!people.length && <span className="b2 c-subtle">일정을 정할 지원자가 없어요</span>}
          </div>
          {selected && (
            <label className="field">
              <span className="label">면접 장소</span>
              <input
                className="input"
                value={selectedInfo.place}
                placeholder="예: 동방"
                onChange={e => updateDraft(selectedId, { place: e.target.value })}
              />
            </label>
          )}
        </div>
        <section className="panel cal-panel fill">
          <div className="row gap-12 wrap">
            <CalNav
              title={`${koDay(start)} ~ ${koDay(addDays(start, 6))}`}
              onMove={n => setStart(addDays(start, n * 7))}
            />
            <span className="spacer" />
            <Segmented
              value={mode}
              onChange={changeMode}
              options={['전체', '희망'].map(v => ({ value: v, label: v }))}
            />
          </div>
          {mode === '희망' && selected && !hopes.length && (
            <span className="b2 c-subtle">{selected.name} 님이 낸 희망 시간이 없어요</span>
          )}
          <WeekGrid
            start={start}
            hopes={hopes}
            hopeOnly={mode === '희망'}
            onPick={selected ? placeAt : undefined}
            events={events.map(e =>
              e.id === selectedId && selected
                ? { ...e, color: 'var(--violet-500)', hint: '클릭으로 일정 제거' }
                : { ...e, muted: true },
            )}
            onEvent={e => {
              if (e.id === selectedId) updateDraft(selectedId, { at: null })
            }}
          />
        </section>
      </div>
    </div>
  )
}
