import PageTitle from '../../components/PageTitle.jsx'
import AnswerSkeletons from '../../components/AnswerSkeletons.jsx'
import InfoBar from '../../components/InfoBar.jsx'
import PeerListSkeleton from '../../components/PeerListSkeleton.jsx'
import { BackLink, Button, Skeleton, UnderTabs } from '../../components/ui/index.js'
import { EVAL_TABS } from '../../constants/recruiting.js'

// 막대 폭은 시안의 예시 값
const INFO = { 이름: 43, 학번: 67, 학과: 61, '현재 학기': 67, 출생년도: 42, 지원일: 81 }

export default function DocEvalSkeleton({ stage }) {
  return (
    <div className="page">
      <div className="page-header flush">
        <PageTitle hidden title={`${stage} 평가`} loading />
        <BackLink to={`/applicants?tab=${stage}`}>지원자 목록</BackLink>
        <span className="spacer" />
        <InfoBar
          items={Object.entries(INFO).map(([label, width]) => [label, <Skeleton key={label} width={width} />])}
        />
      </div>
      <div className="body-row stretch eval-row" inert>
        <PeerListSkeleton />
        <section className="panel fill answer-panel">
          <AnswerSkeletons />
        </section>
        <section className="panel side-panel gap-28 min-w-0">
          <UnderTabs label="평가" tabs={EVAL_TABS} value={EVAL_TABS[0]} locked={EVAL_TABS.slice(1)} />
          {[1, 2].map(i => (
            <div key={i} className="col gap-16">
              <div className="row gap-12 items-start px-4">
                <div className="b1l col fill">
                  <span>
                    <Skeleton width={250} />
                  </span>
                  <span>
                    <Skeleton width={170} />
                  </span>
                </div>
                <Skeleton width={79} height={28} radius="sm" />
              </div>
              <Skeleton height={135} radius="md" />
            </div>
          ))}
          <div className="col gap-16">
            <div className="row gap-8 px-4">
              <h2 className="h7 fill">총평</h2>
              <Skeleton width={42} height={24} />
              <Skeleton width={120} height={28} radius="sm" />
            </div>
            <Skeleton height={135} radius="md" />
          </div>
          <Button block variant="primary" disabled>
            내 평가 제출하기
          </Button>
        </section>
      </div>
    </div>
  )
}
