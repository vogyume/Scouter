import PageTitle from '../../components/PageTitle.jsx'
import AnswerSkeletons from '../../components/AnswerSkeletons.jsx'
import InfoBar from '../../components/InfoBar.jsx'
import PeerListSkeleton from '../../components/PeerListSkeleton.jsx'
import QuestionCardSkeleton from '../../components/QuestionCardSkeleton.jsx'
import { BackLink, Button, Skeleton, UnderTabs } from '../../components/ui/index.js'

// 막대 폭은 시안의 예시 값
const INFO = { 이름: 43, 학번: 67, 학과: 61, '면접 일시': 77 }

export default function QuestionnaireSkeleton() {
  return (
    <div className="page">
      <div className="page-header flush">
        <PageTitle hidden title="질문지 설계" loading />
        <BackLink to="/applicants?tab=면접">지원자 목록</BackLink>
        <span className="spacer" />
        <InfoBar
          items={Object.entries(INFO).map(([label, width]) => [label, <Skeleton key={label} width={width} />])}
        />
      </div>
      <div className="body-row stretch eval-row" inert>
        <PeerListSkeleton />
        <section className="panel fill col gap-32 main-panel">
          <UnderTabs label="지원자가 낸 자료" tabs={['지원서', '과제']} value="지원서" />
          <AnswerSkeletons />
        </section>
        <section className="panel side-panel gap-12">
          <div className="col gap-12">
            <QuestionCardSkeleton title={240} tags={[127]} />
            <QuestionCardSkeleton title={240} tags={[127]} />
            <input className="input" aria-label="개인 질문 추가" placeholder="질문을 입력하고 Enter로 추가" />
          </div>
          <div className="sticky-bottom col gap-12">
            <div className="row b2">
              <span className="fill m">개인 질문 배점</span>
              <Skeleton width={60} />
            </div>
            <Button block variant="primary" disabled>
              질문지 저장
            </Button>
            <Button block variant="subprimary" disabled>
              저장하고 면접 진행
            </Button>
          </div>
        </section>
      </div>
    </div>
  )
}
