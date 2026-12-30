import { SECTIONS } from './sections.js'

export default function Toc({ active, onPick }) {
  return (
    <nav className="panel list-panel w200 toc" aria-label="평가 설계 목차">
      <div className="list-title">
        <span className="b1 bd">평가 설계</span>
      </div>
      <div className="list-divider" />
      <div className="list-items">
        {Object.entries(SECTIONS).map(([id, title]) => (
          <button
            key={id}
            className={`list-item ${active === id ? 'sel' : ''}`}
            aria-current={active === id || undefined}
            onClick={() => onPick(id)}
          >
            {title}
          </button>
        ))}
      </div>
    </nav>
  )
}
