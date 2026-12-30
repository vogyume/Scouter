// 불러오는 중 막대. 글자 자리에 그대로 넣으면 줄 높이가 유지된다. radius: sm | md
export function Skeleton({ width, height = 14, radius }) {
  return <span className="skeleton" style={{ width, height, borderRadius: radius && `var(--r-${radius})` }} />
}

// 표의 불러오는 중 행. children은 행 번호를 받아 칸을 돌려준다
export function SkeletonRows({ count, children }) {
  return Array.from({ length: count }, (_, i) => (
    <tr key={i} aria-hidden>
      {children(i)}
    </tr>
  ))
}
