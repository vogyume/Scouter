import { Skeleton } from './ui/index.js'

export default function PeerListSkeleton() {
  return (
    <section className="panel list-panel">
      <div className="list-title">
        <h2 className="b1 bd">지원자</h2>
        <span className="cap">
          <Skeleton width={52} />
        </span>
      </div>
      <div className="list-divider" />
      <div className="list-items">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="list-item">
            <Skeleton width={48} />
          </div>
        ))}
      </div>
    </section>
  )
}
