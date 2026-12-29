// 화면 낭독기는 이미 있던 영역의 변화만 읽으므로 바깥 요소는 항상 둔다
export default function Toast({ message }) {
  return <div role="status">{message && <div className="toast">{message}</div>}</div>
}
