import { useEffect, useState } from 'react'
import { PREVIEW } from '../api/preview.js'

// 화면의 데이터를 불러오는 중인지
// TODO: 서버 연결 시 조회 요청의 상태로 교체 (지금은 확인용 주소에서만 true)
export function useLoading() {
  const [loading, setLoading] = useState(PREVIEW === 'loading' || PREVIEW === 'slow')
  useEffect(() => {
    if (PREVIEW !== 'slow') return
    const timer = setTimeout(() => setLoading(false), 1500)
    return () => clearTimeout(timer)
  }, [])
  return loading
}
