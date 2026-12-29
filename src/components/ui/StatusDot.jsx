// 심사 상태 점
const DONE = ['합격', '멤버 등록 완료']
const OUT = ['불합격', '인큐베이팅 탈락']
export function StatusDot({ status, plain }) {
  const tone = DONE.includes(status) ? 'done' : OUT.includes(status) ? 'out' : ''
  return (
    <span className="status nowrap">
      {!plain && <span className={`dot ${tone}`} />}
      {status}
    </span>
  )
}
