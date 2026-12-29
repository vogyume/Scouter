import { useEffect } from 'react'

// h1과 브라우저 탭 제목. 시안에 제목이 없는 화면은 hidden
export default function PageTitle({ title, hidden }) {
  useEffect(() => {
    document.title = `${title} · 스카우터`
    return () => {
      document.title = '스카우터'
    }
  }, [title])
  return <h1 className={hidden ? 'sr-only' : 'h4'}>{title}</h1>
}
