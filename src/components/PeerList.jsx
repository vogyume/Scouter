// 왼쪽 지원자 목록 (서류·과제 평가, 질문지 설계 공용)
export default function PeerList({ people, selectedId, isDone, onPick }) {
  return (
    <section className="panel list-panel">
      <div className="list-title"><span className="b1 bd">지원자</span><span className="cap m c-subtle">{people.filter(isDone).length}/{people.length}명 완료</span></div>
      <div className="list-divider" />
      <div className="list-items">
        {people.map(p => <button key={p.id} className={`list-item ${p.id === selectedId ? 'sel' : ''}`} onClick={() => onPick(p.id)}>{p.name}{isDone(p) && <small>완료</small>}</button>)}
      </div>
    </section>
  )
}
