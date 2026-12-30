import { Sparkles } from 'lucide-react'
import PageTitle from '../../components/PageTitle.jsx'
import { CalNav, WeekSkeleton } from '../../components/Calendar.jsx'
import { BackLink, Button, Segmented, Skeleton } from '../../components/ui/index.js'

export default function ScheduleCreateSkeleton({ backTo }) {
  return (
    <div className="page">
      <div className="page-header flush gap-8">
        <PageTitle hidden title="면접 일정 생성" loading />
        <BackLink to={backTo}>뒤로가기</BackLink>
        <span className="spacer" />
        <Button size="md" variant="subprimary" disabled>
          <Sparkles size={16} />
          자동 생성
        </Button>
        <Button size="md" variant="primary" disabled>
          저장하기
        </Button>
      </div>
      <div className="body-row sched-row" inert>
        <div className="sched-side">
          <div className="field">
            <span className="label">현재 학기</span>
            <span className="h7">
              <Skeleton width={60} height={16} />
            </span>
          </div>
          <div className="field">
            <span className="label">파트</span>
            <Skeleton height={32} radius="md" />
          </div>
          <div className="field">
            <span className="label">지원자 선택</span>
            <Skeleton height={40} radius="md" />
            <Skeleton height={40} radius="md" />
            <Skeleton height={40} radius="md" />
          </div>
          <div className="field">
            <span className="label">면접 장소</span>
            <Skeleton height={32} radius="md" />
          </div>
        </div>
        <section className="panel cal-panel fill">
          <div className="row gap-12 wrap">
            <CalNav title={<Skeleton width={160} height={18} />} />
            <span className="spacer" />
            <Segmented label="시간표 보기" value="전체" options={['전체', '희망'].map(v => ({ value: v, label: v }))} />
          </div>
          <WeekSkeleton />
        </section>
      </div>
    </div>
  )
}
