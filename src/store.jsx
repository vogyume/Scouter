import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { createApi } from './api/index.js'
import { initialState } from './api/initialState.js'
import { session } from './api/session.js'
import { clearState, loadState, saveState } from './api/storage.js'

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const [state, setState] = useState(loadState)
  const [toastMsg, setToastMsg] = useState('')
  const timer = useRef()

  // 상태 변경은 api를 통해서만 한다
  const api = useMemo(
    () =>
      createApi(fn => {
        setState(prev => {
          const next = structuredClone(prev)
          fn(next)
          return next
        })
      }),
    [],
  )

  const toast = useCallback(msg => {
    setToastMsg(msg)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setToastMsg(''), 2200)
  }, [])

  useEffect(() => {
    if (!saveState(state)) toast('브라우저에 저장하지 못했어요. 새로고침하면 바꾼 내용이 사라져요')
  }, [state, toast])

  const reset = useCallback(() => {
    clearState()
    setState(initialState())
    toast('예시 데이터를 처음 상태로 되돌렸어요')
  }, [toast])

  return (
    <StoreContext.Provider value={{ state, api, session, toast, reset }}>
      {children}
      {toastMsg && <div className="toast">{toastMsg}</div>}
    </StoreContext.Provider>
  )
}

export const useStore = () => useContext(StoreContext)
