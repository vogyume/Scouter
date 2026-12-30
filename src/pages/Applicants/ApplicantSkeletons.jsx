import { Skeleton, SkeletonRows } from '../../components/ui/index.js'

const NAMES = [57, 53]
const PARTS = [20, 38, 58, 52, 46, 20]

export default function ApplicantSkeletons({ stage }) {
  const isInterview = stage === '면접'
  return (
    <SkeletonRows count={6}>
      {i => (
        <>
          <td className="l t-name">
            <Skeleton width={NAMES[i % 2]} />
          </td>
          <td className={isInterview ? '' : 't-part'}>
            <Skeleton width={isInterview ? 65 : PARTS[i]} />
          </td>
          <td>
            <Skeleton width={65} />
          </td>
          <td className={isInterview ? 't-when' : ''}>
            <Skeleton width={71} />
          </td>
          <td className="t-status">
            <Skeleton width={42} />
          </td>
          <td className="t-act">{stage !== '인큐베이팅' && <Skeleton width={68} height={28} radius="sm" />}</td>
        </>
      )}
    </SkeletonRows>
  )
}
