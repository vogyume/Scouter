import { INTERVIEW_MINS } from '../constants/recruiting.js'
import { addMins } from './date.js'

export const minutesOf = iso => Number(iso.slice(11, 13)) * 60 + Number(iso.slice(14, 16))
export const toEvent = a => ({ id: a.id, name: a.name, part: a.part, at: a.interviewAt, place: a.interviewPlace })
const overlaps = (x, y) => x < addMins(y, INTERVIEW_MINS) && y < addMins(x, INTERVIEW_MINS)
// 같은 파트는 면접관이 겹쳐 동시에 진행할 수 없다
export const isBusy = (events, part, at, exceptId) =>
  events.some(e => e.id !== exceptId && e.part === part && overlaps(e.at, at))

// 희망 시간 순으로 빈자리에 배정 → { 지원자: 시각 }
export function autoAssign(people, events, hopes, part) {
  const taken = [...events]
  const assigned = {}
  people.forEach(applicant => {
    const at = (hopes[applicant.id] || []).find(h => !isBusy(taken, part, h, applicant.id))
    if (at) {
      assigned[applicant.id] = at
      taken.push({ id: applicant.id, part, at })
    }
  })
  return assigned
}

// 겹치는 일정을 나란히 놓을 칸 계산
export function withLanes(list) {
  const out = []
  let group = []
  let end = 0
  const flush = () => {
    const lanes = Math.max(0, ...group.map(g => g.lane + 1))
    group.forEach(g => out.push({ ...g, lanes }))
    group = []
  }
  for (const event of [...list].sort((a, b) => a.at.localeCompare(b.at))) {
    const start = minutesOf(event.at)
    if (start >= end) {
      flush()
      end = 0
    }
    let lane = 0
    while (group.some(g => g.lane === lane && g.s + INTERVIEW_MINS > start)) lane++
    group.push({ ...event, s: start, lane })
    end = Math.max(end, start + INTERVIEW_MINS)
  }
  flush()
  return out
}
