import { useEffect } from 'react'

// h1과 브라우저 탭 제목. 시안에 제목이 없는 화면은 hidden, 불러오는 중에는 loading으로 화면 낭독기에 알린다
export default function PageTitle({ title, hidden, loading }) {
  useEffect(() => {
    document.title = `${title} · 스카우터`
    return () => {
      document.title = '스카우터'
    }
  }, [title])
  return (
    <>
      <h1 className={hidden ? 'sr-only' : 'h4'}>{title}</h1>
      {loading && (
        <span className="sr-only" role="status">
          불러오는 중이에요
        </span>
      )}
    </>
  )
}
