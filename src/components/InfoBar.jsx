// items: [[이름, 값], ...]
export default function InfoBar({ items }) {
  return (
    <div className="info-bar">
      {items.map(([label, value], i) => (
        <span key={label} className="row gap-12">
          {i > 0 && <i />}
          <span className="row">
            <span className="k">{label}</span>
            <span className="v">{value}</span>
          </span>
        </span>
      ))}
    </div>
  )
}
