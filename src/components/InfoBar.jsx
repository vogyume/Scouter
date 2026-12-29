// 상세 화면 머리말의 정보 줄. items: [[이름, 값], …] (값은 글자나 배지)
export default function InfoBar({ items }) {
  return (
    <div className="info-bar">
      {items.map(([k, v], i) => (
        <span key={k} className="row gap-12">{i > 0 && <i />}<span className="row"><span className="k">{k}</span><span className="v">{v}</span></span></span>
      ))}
    </div>
  )
}
