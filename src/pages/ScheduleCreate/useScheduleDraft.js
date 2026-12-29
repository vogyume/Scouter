import { useState } from 'react'
import { addDays, weekStart } from '../../lib/date.js'
import { isClosed } from '../../lib/interview.js'
import { autoAssign, isBusy, toEvent } from '../../lib/schedule.js'
import { useStore } from '../../store/useStore.js'

// 저장 전 면접 일정의 상태와 계산. targetId: 처음에 선택할 지원자
export function useScheduleDraft(targetId) {
  const { state, api } = useStore()
  // 면접이 끝난 지원자는 일정을 바꿀 수 없다
  const candidates = state.applicants.filter(a => a.status.면접 && !isClosed(state, a))
  const findCandidate = id => candidates.find(a => a.id === id)
  const target = findCandidate(targetId)
  const parts = [...new Set(candidates.map(a => a.part))]
  const [part, setPart] = useState(target?.part ?? parts[0])
  const people = candidates.filter(a => a.part === part)
  const [selectedId, setSelectedId] = useState(target?.id ?? people[0]?.id)
  const selected = people.find(a => a.id === selectedId)
  const hopes = state.hopes[selectedId] || []

  const [draft, setDraft] = useState({}) // 저장 전 변경분: { 지원자: { at, place } }
  const infoOf = a => draft[a.id] ?? { at: a.interviewAt ?? null, place: a.interviewPlace ?? '' }
  const update = changes =>
    setDraft(d => ({ ...d, [selectedId]: { ...infoOf(findCandidate(selectedId)), ...changes } }))
  const dirty = Object.entries(draft).some(([id, info]) => {
    const applicant = findCandidate(id)
    return (
      applicant &&
      ((applicant.interviewAt ?? null) !== info.at || (applicant.interviewPlace ?? '') !== info.place.trim())
    )
  })
  const events = state.applicants
    .filter(a => a.status.면접)
    .map(a => ({ ...toEvent(a), ...(isClosed(state, a) ? {} : infoOf(a)) }))
    .filter(e => e.at)

  // 보고 있는 주의 시작일. 지원자를 고르면 일정이나 희망 시간이 있는 주로 옮긴다
  const firstDay = id => {
    const applicant = findCandidate(id)
    const at = applicant && (infoOf(applicant).at ?? state.hopes[id]?.[0])
    return weekStart(at ? new Date(at) : new Date())
  }
  const [start, setStart] = useState(() => firstDay(selectedId))
  const showHopeWeek = () => {
    const end = addDays(start, 7)
    const hasHope = hopes.some(h => new Date(h) >= start && new Date(h) < end)
    if (hopes.length && !hasHope) setStart(weekStart(new Date(hopes[0])))
  }

  const selectApplicant = id => {
    setSelectedId(id)
    setStart(firstDay(id))
  }
  const selectPart = next => {
    setPart(next)
    selectApplicant(candidates.find(a => a.part === next).id)
  }
  // 희망 시간에 맞춰 빈 일정을 채우고, 넣은 인원수를 돌려준다
  const assignAll = () => {
    const unscheduled = people.filter(a => !infoOf(a).at)
    const found = Object.entries(autoAssign(unscheduled, events, state.hopes, part))
    const added = Object.fromEntries(found.map(([id, at]) => [id, { ...infoOf(findCandidate(id)), at }]))
    if (found.length) {
      setDraft(d => ({ ...d, ...added }))
      setStart(weekStart(new Date((added[selectedId] ?? Object.values(added)[0]).at)))
    }
    return found.length
  }
  const save = () => {
    api.schedules.save(draft)
    setDraft({})
  }

  return {
    parts,
    part,
    selectPart,
    people,
    selected,
    selectApplicant,
    hopes,
    infoOf,
    events,
    isBusyAt: at => isBusy(events, part, at, selectedId),
    setTime: at => update({ at }),
    setPlace: place => update({ place }),
    start,
    moveWeek: n => setStart(addDays(start, n * 7)),
    showHopeWeek,
    assignAll,
    dirty,
    save,
  }
}
