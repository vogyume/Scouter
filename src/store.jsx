import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import * as M from './data/mock.js'

const KEY = 'scouter-draft-v2'

function initial() {
  return structuredClone({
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
  })
}

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...initial(), ...JSON.parse(raw) }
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
