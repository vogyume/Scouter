// 왼쪽 지원자 목록
export default function PeerList({ people, selectedId, isDone, onPick }) {
  return (
    <section className="panel list-panel">
      <div className="list-title">
        <h2 className="b1 bd">지원자</h2>
        <span className="cap m c-subtle">
          {people.filter(isDone).length}/{people.length}명 완료
        </span>
      </div>
      <div className="list-divider" />
      <div className="list-items">
        {people.map(person => (
          <button
            key={person.id}
            className={`list-item ${person.id === selectedId ? 'sel' : ''}`}
            aria-current={person.id === selectedId || undefined}
            onClick={() => onPick(person.id)}
          >
            {person.name}
            {isDone(person) && <small>완료</small>}
          </button>
        ))}
      </div>
    </section>
  )
}
