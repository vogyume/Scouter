import { useEffect } from 'react'

// 화면 제목(h1)과 브라우저 탭 제목. 시안에 제목이 보이지 않는 화면은 hidden으로 화면 낭독기에만 알린다
export default function PageTitle({ title, hidden }) {
  useEffect(() => {
    document.title = `${title} · 스카우터`
    return () => { document.title = '스카우터' }
  }, [title])
  return <h1 className={hidden ? 'sr-only' : 'h4'}>{title}</h1>
}
