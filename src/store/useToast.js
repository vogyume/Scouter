import { useCallback, useRef, useState } from 'react'

const SHOW_MS = 2200

export function useToast() {
  const [message, setMessage] = useState('')
  const timer = useRef()
  const toast = useCallback(text => {
    setMessage(text)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setMessage(''), SHOW_MS)
  }, [])
  return [message, toast]
}
