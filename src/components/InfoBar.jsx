// 상세 화면 머리말의 정보 줄. items: [[이름, 값], …]
export default function InfoBar({ items }) {
  return (
    <div className="info-bar">
      {items.map(([k, v], i) => (
        <span key={k} className="row gap-12">{i > 0 && <i />}<span><span className="k">{k}</span><span className="v" style={k === '심사 상태' ? { color: 'var(--violet-600)' } : undefined}>{v}</span></span></span>
      ))}
    </div>
  )
}
