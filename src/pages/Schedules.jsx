// 면접 일정은 기존 서비스 플로우를 그대로 옮긴다. 실서비스 캡처를 받으면 이 화면을 채운다.
export default function Schedules() {
  return (
    <div className="page">
      <div className="page-header"><span className="h4">면접 일정</span></div>
      <section className="panel empty" style={{ padding: '120px 0' }}>
        <div className="h7 c-neutral" style={{ marginBottom: 8 }}>면접 일정</div>
        기존 서비스의 면접 일정 화면을 그대로 옮길 자리예요.
      </section>
    </div>
  )
}
