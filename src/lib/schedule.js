import { INTERVIEW_MINS } from '../constants/recruiting.js'
import { addMins } from './date.js'

// 면접 일정 규칙
export const minutesOf = iso => Number(iso.slice(11, 13)) * 60 + Number(iso.slice(14, 16))
export const toEvent = a => ({ id: a.id, name: a.name, part: a.part, at: a.interviewAt, place: a.interviewPlace })
const overlaps = (x, y) => x < addMins(y, INTERVIEW_MINS) && y < addMins(x, INTERVIEW_MINS)
// 같은 파트는 면접관이 겹친다
export const isBusy = (events, part, at, exceptId) => events.some(e => e.id !== exceptId && e.part === part && overlaps(e.at, at))

// 일정이 없는 지원자를 희망 시간 순서대로 빈자리에 넣는다 → { 지원자: 시각 }
export function autoAssign(people, events, hopes, part) {
  const taken = [...events], out = {}
  people.forEach(a => {
    const at = (hopes[a.id] || []).find(h => !isBusy(taken, part, h, a.id))
    if (at) { out[a.id] = at; taken.push({ id: a.id, part, at }) }
  })
  return out
}

// 같은 시간대 일정은 칸을 나눠 나란히 놓는다
export function withLanes(list) {
  const out = []
  let group = [], end = 0
  const flush = () => { const n = Math.max(0, ...group.map(g => g.lane + 1)); group.forEach(g => out.push({ ...g, lanes: n })); group = [] }
  for (const ev of [...list].sort((a, b) => a.at.localeCompare(b.at))) {
    const s = minutesOf(ev.at)
    if (s >= end) { flush(); end = 0 }
    let lane = 0
    while (group.some(g => g.lane === lane && g.s + INTERVIEW_MINS > s)) lane++
    group.push({ ...ev, s, lane }); end = Math.max(end, s + INTERVIEW_MINS)
  }
  flush()
  return out
}
