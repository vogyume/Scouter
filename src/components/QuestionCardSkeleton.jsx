import { Skeleton } from './ui/index.js'

// title: 질문 막대 폭, tags: 요구조건 막대 폭
export default function QuestionCardSkeleton({ title, tags }) {
  return (
    <div className="card qcard">
      <div className="col gap-16">
        <div className="row gap-12 items-start">
          <div className="qcard-title fill">
            <Skeleton width={`min(${title}px, 100%)`} height={16} />
          </div>
          <Skeleton width={68} height={28} radius="sm" />
        </div>
        <div className="tag-row">
          {tags.map(width => (
            <Skeleton key={width} width={width} height={24} radius="sm" />
          ))}
        </div>
      </div>
    </div>
  )
}
