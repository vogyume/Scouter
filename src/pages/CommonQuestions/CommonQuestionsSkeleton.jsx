import PageTitle from '../../components/PageTitle.jsx'
import InfoBar from '../../components/InfoBar.jsx'
import QuestionCardSkeleton from '../../components/QuestionCardSkeleton.jsx'
import { BackLink, Button, Skeleton } from '../../components/ui/index.js'
import { SCORE_LABELS } from '../../constants/recruiting.js'

const SECTIONS = [
  { name: '사전 안내 멘트' },
  { name: '인트로 필수 질문' },
  { name: '컬처핏 질문' },
  { name: '파트 공통 질문', note: '파트별', selected: true },
  { name: '지원자 개인 질문', note: '—' },
  { name: '아웃트로 필수 질문' },
  { name: '면접 마무리 멘트' },
]

export default function CommonQuestionsSkeleton() {
  return (
    <div className="page">
      <div className="page-header flush">
        <PageTitle hidden title="공통 질문 설계" loading />
        <BackLink to="/applicants?tab=면접">지원자 목록</BackLink>
        <span className="spacer" />
        <InfoBar items={[['기수', <Skeleton key="semester" width={32} />]]} />
      </div>
      <div className="body-row stretch eval-row" inert>
        <section className="panel list-panel w200">
          <div className="list-title">
            <h2 className="b1 bd">면접 순서</h2>
          </div>
          <div className="list-divider" />
          <div className="list-items">
            {SECTIONS.map(({ name, note, selected }) => (
              <button key={name} className={`list-item ${selected ? 'sel' : ''}`}>
                {name}
                <small>{note}</small>
              </button>
            ))}
          </div>
        </section>
        <section className="panel fill col gap-16 main-panel">
          <div className="panel-title">
            <div className="row gap-8">
              <h2 className="h7 fill">공통 질문 설계</h2>
              <Skeleton width={78} />
            </div>
          </div>
          <div className="col gap-12">
            <QuestionCardSkeleton title={420} tags={[93, 127]} />
            <QuestionCardSkeleton title={420} tags={[93, 127]} />
          </div>
        </section>
        <section className="panel side-panel gap-24">
          <div className="col gap-16">
            <h2 className="h7 px-4">배점 설정</h2>
            <div className="col score-table">
              {Object.values(SCORE_LABELS).map(label => (
                <div key={label} className="row h-48">
                  <span className="fill">{label}</span>
                  <span className="row gap-8 b2 c-muted">
                    <Skeleton width={48} height={28} radius="md" />점
                  </span>
                </div>
              ))}
              <div className="hr my-4" />
              <div className="row sb h-48">
                <span className="fill">총점</span>
                <Skeleton width={73} />
              </div>
              <div className="row h-48">
                <span className="fill sb">합격 기준</span>
                <span className="row gap-8 b2 c-muted">
                  <Skeleton width={48} height={28} radius="md" />점 이상
                </span>
              </div>
            </div>
          </div>
          <div className="sticky-bottom">
            <Button block variant="primary" disabled>
              저장
            </Button>
          </div>
        </section>
      </div>
    </div>
  )
}
