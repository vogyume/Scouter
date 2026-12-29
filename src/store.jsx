import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import * as M from './data/mock.js'
import { freezeClosed } from './lib/interview.js'

const KEY = 'scouter-draft-v2'

function initial() {
  return freezeClosed(structuredClone({
    ver: 4,
    role: 'Admin', // 시안 확인용 권한 (Admin · HM)
    hopes: M.hopes,
    applicants: M.applicants,
    docEvals: M.docEvals,
    docComments: M.docComments,
    docMax: Object.fromEntries(M.docQuestions.map(q => [q.id, q.max])),
    design: M.initialDesign,
    savedDesign: M.initialDesign,
    sections: M.interviewSections,
    scoring: M.initialScoring,
    personal: M.personalQuestions,
    questionnaireSaved: { a2: true, a3: true },
    records: M.interviewRecords,
    templates: M.mailTemplates,
    sent: M.sentMails,
    members: M.members,
  }))
}

// 예전 저장본 옮기기: 서류 상태는 '심사 중'으로 합치고, 답변 기록은 메모로 옮긴다
function migrate(s, saved) {
  s.applicants.forEach(a => { if (['평가 대기', '평가 중'].includes(a.status.서류)) a.status.서류 = '심사 중' })
  Object.entries(s.records).forEach(([id, r]) => {
    r.chat ??= structuredClone(M.interviewRecords[id]?.chat ?? []) // 채팅이 생기기 전 저장본에는 예시 대화를 채움
    const tails = r.tails || {}
    Object.entries(r.answers || {}).forEach(([qid, text]) => {
      const tail = (tails[qid] || []).map(t => `${t.q}\n${t.a}`)
      const body = [text, ...tail].filter(t => t?.trim()).join('\n\n')
      if (body) { r.comments ??= {}; (r.comments[qid] ??= []).unshift({ id: 'ans-' + qid, author: M.ME, time: '면접 중', text: body, replies: [] }) }
    })
    delete r.answers; delete r.tails
  })
  if ((saved.ver ?? 0) < 3) { // 면접 일정·심사 상태·메일 변수가 바뀐 버전
    s.applicants.forEach(a => {
      const old = a.interviewAt?.match(/^(\d\d)\/(\d\d) (\d\d:\d\d)$/)
      if (old) { a.interviewAt = `2026-${old[1]}-${old[2]}T${old[3]}`; a.interviewPlace ??= '동방' }
      if (a.status.면접 === '미제출') (s.records[a.id] ??= { cur: null, seen: [], chat: [], comments: {}, evals: {} }).ended = true
      if (['일정 미배정', '일정 확정', '미제출'].includes(a.status.면접)) a.status.면접 = '진행 전'
    })
    const sample = M.mailTemplates.find(t => t.id === 'tp4')
    if (!s.templates.some(t => t.id === 'tp4')) s.templates.push(structuredClone(sample))
    s.ver = 3
  }
  if ((saved.ver ?? 0) < 4) { // 질문자는 면접 기록으로 옮기고, HR 등록 항목과 컬처핏 후보를 새로 채운 버전
    s.applicants.forEach(a => {
      const r = s.records[a.id]
      if (!r || r.ended) return
      const old = s.sections.flatMap(x => x.key === 'personal' ? s.personal[a.id] || [] : x.questions).filter(q => q.asker)
      r.askers ??= Object.fromEntries(old.map(q => [q.id, q.asker]))
    })
    s.sections = s.sections.map(x => {
      const next = structuredClone(M.interviewSections.find(m => m.key === x.key))
      if (['part', 'personal'].includes(x.key)) return x
      if (x.key === 'culture') next.questions.forEach(q => { const o = x.questions.find(p => p.id === q.id); if (o) q.max = Number(o.max) || 0 })
      return next
    })
    s.ver = 4
  }
  return freezeClosed(s)
}

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) { const saved = JSON.parse(raw); return migrate({ ...initial(), ...saved }, saved) }
  } catch { /* 저장본이 깨졌으면 초기값 */ }
  return initial()
}

const Ctx = createContext(null)

export function StoreProvider({ children }) {
  const [state, setState] = useState(load)
  const [toastMsg, setToastMsg] = useState('')
  const timer = useRef()

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(state)) }, [state])

  // update(draft => { ... }) 형태로 깊은 복사본을 고친다
  const update = useCallback((fn) => {
    setState(prev => { const next = structuredClone(prev); fn(next); return next })
  }, [])

  const toast = useCallback((msg) => {
    setToastMsg(msg); clearTimeout(timer.current)
    timer.current = setTimeout(() => setToastMsg(''), 2200)
  }, [])

  const reset = useCallback(() => { localStorage.removeItem(KEY); setState(initial()); toast('예시 데이터를 처음 상태로 되돌렸어요') }, [toast])

  return (
    <Ctx.Provider value={{ state, update, toast, reset }}>
      {children}
      {toastMsg && <div className="toast">{toastMsg}</div>}
    </Ctx.Provider>
  )
}

export const useStore = () => useContext(Ctx)
export const memberName = (state, id) => state.members.find(m => m.id === id)?.name ?? '—'
