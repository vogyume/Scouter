import * as mock from '../data/mock.js'
import { freezeClosed } from '../lib/interview.js'
import { initialState } from './initialState.js'
import { PREVIEW, emptyState } from './preview.js'

// localStorage 저장. 서버 연결 시 삭제
const KEY = 'scouter-draft-v2'

// 저장 실패 시 false
export function saveState(state) {
  if (PREVIEW === 'empty') return true
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}
export const clearState = () => localStorage.removeItem(KEY)

export function loadState() {
  if (PREVIEW === 'empty') return emptyState()
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const saved = JSON.parse(raw)
      return migrate({ ...initialState(), ...saved }, saved)
    }
  } catch {
    /* 저장본이 깨졌으면 초기값 */
  }
  return initialState()
}

// 이전 버전 저장본 변환
function migrate(state, saved) {
  state.applicants.forEach(applicant => {
    if (['평가 대기', '평가 중'].includes(applicant.status.서류)) applicant.status.서류 = '심사 중'
  })
  Object.entries(state.records).forEach(([id, record]) => {
    record.chat ??= structuredClone(mock.interviewRecords[id]?.chat ?? [])
    const tails = record.tails || {}
    Object.entries(record.answers || {}).forEach(([qid, text]) => {
      const tail = (tails[qid] || []).map(t => `${t.q}\n${t.a}`)
      const body = [text, ...tail].filter(t => t?.trim()).join('\n\n')
      if (body) {
        record.comments ??= {}
        ;(record.comments[qid] ??= []).unshift({
          id: 'ans-' + qid,
          author: mock.ME,
          time: '면접 중',
          text: body,
          replies: [],
        })
      }
    })
    delete record.answers
    delete record.tails
  })
  if ((saved.ver ?? 0) < 3) {
    // v3: 면접 일시 형식, 심사 상태, 메일 변수
    state.applicants.forEach(applicant => {
      const legacy = applicant.interviewAt?.match(/^(\d\d)\/(\d\d) (\d\d:\d\d)$/)
      if (legacy) {
        applicant.interviewAt = `2026-${legacy[1]}-${legacy[2]}T${legacy[3]}`
        applicant.interviewPlace ??= '동방'
      }
      if (applicant.status.면접 === '미제출')
        (state.records[applicant.id] ??= { cur: null, seen: [], chat: [], comments: {}, evals: {} }).ended = true
      if (['일정 미배정', '일정 확정', '미제출'].includes(applicant.status.면접)) applicant.status.면접 = '진행 전'
    })
    const sample = mock.mailTemplates.find(t => t.id === 'tp4')
    if (!state.templates.some(t => t.id === 'tp4')) state.templates.push(structuredClone(sample))
    state.ver = 3
  }
  if ((saved.ver ?? 0) < 4) {
    // v4: 질문자를 면접 기록으로 이동, HR 등록 항목
    state.applicants.forEach(applicant => {
      const record = state.records[applicant.id]
      if (!record || record.ended) return
      const old = state.sections
        .flatMap(x => (x.key === 'personal' ? state.personal[applicant.id] || [] : x.questions))
        .filter(q => q.asker)
      record.askers ??= Object.fromEntries(old.map(q => [q.id, q.asker]))
    })
    state.sections = state.sections.map(x => {
      const next = structuredClone(mock.interviewSections.find(m => m.key === x.key))
      if (['part', 'personal'].includes(x.key)) return x
      if (x.key === 'culture')
        next.questions.forEach(q => {
          const o = x.questions.find(p => p.id === q.id)
          if (o) q.max = Number(o.max) || 0
        })
      return next
    })
    state.ver = 4
  }
  return freezeClosed(state)
}
