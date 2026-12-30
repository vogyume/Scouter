import { Plus } from 'lucide-react'
import PageTitle from '../../components/PageTitle.jsx'
import { STAGES } from '../../constants/recruiting.js'
import { Badge, Button, Skeleton } from '../../components/ui/index.js'
import Section from './Section.jsx'
import Toc from './Toc.jsx'
import { JD_FIELDS, TARGET_FIELDS } from './sections.js'

// 막대 폭은 시안의 예시 값
const TABS = [26, 28, 64] // 서류 말고는 꺼져 있을 수 있어 막대로 보인다
const SCORE_ROWS = [74, 98, 54, 49]
const SHEET_OPTIONS = ['종합 의견 필수', '추천 의견(합격 · 보류 · 불합격) 받기']

function FieldSkeletons({ fields }) {
  return (
    <div className="grid2">
      {Object.values(fields).map(label => (
        <div key={label} className="field">
          <span className="label">{label}</span>
          <Skeleton height={120} radius="md" />
        </div>
      ))}
    </div>
  )
}

function StageItemSkeleton({ hasQuestion }) {
  return (
    <div className="card col gap-16 p-16">
      <div className="row gap-8 h-28">
        <Skeleton width={24} height={24} radius="sm" />
        <Skeleton width={64} />
      </div>
      <div className="row gap-16 item-fields items-start">
        <div className="field item-name">
          <span className="label">항목 이름</span>
          <Skeleton height={32} radius="md" />
        </div>
        <div className="field fill">
          <span className="label">판단 기준</span>
          <Skeleton height={32} radius="md" />
        </div>
      </div>
      <div className="q-box">
        <span className="cap">
          <Skeleton width={40} />
        </span>
        {hasQuestion && <Skeleton height={32} radius="md" />}
        <div>
          <Button size="sm" variant="transparent" disabled>
            <Plus size={14} />
            질문 추가
          </Button>
        </div>
      </div>
    </div>
  )
}

export default function DesignSkeleton() {
  return (
    <div className="page">
      <div className="page-header">
        <PageTitle title="평가 설계" loading />
        <span className="spacer" />
        <span className="b2">
          <Skeleton width={189} />
        </span>
        <Button size="md" disabled>
          되돌리기
        </Button>
        <Button size="md" variant="primary" disabled>
          저장
        </Button>
      </div>
      <div className="body-row design-row" inert>
        <Toc active="target" />
        <div className="col gap-16 fill">
          <Section id="target">
            <FieldSkeletons fields={TARGET_FIELDS} />
          </Section>
          <Section id="jd">
            <FieldSkeletons fields={JD_FIELDS} />
          </Section>
          <Section id="stages">
            <div className="col gap-8">
              {STAGES.map((name, i) => (
                <div key={name} className="card row gap-12 stage-row">
                  <Badge className="num">{i + 1}</Badge>
                  <span className="b1 m fill">{name}</span>
                  <Skeleton width={34} height={20} radius="md" />
                </div>
              ))}
            </div>
          </Section>
          <Section
            id="items"
            action={
              <Button size="sm" disabled>
                <Plus size={14} />
                평가항목 추가
              </Button>
            }
          >
            <div className="chip-tabs">
              <button className="chip-tab sel">{STAGES[0]}</button>
              {TABS.map(width => (
                <span key={width} className="chip-tab row">
                  <Skeleton width={width} />
                </span>
              ))}
            </div>
            <div className="col gap-12">
              <StageItemSkeleton hasQuestion />
              <StageItemSkeleton hasQuestion />
              <StageItemSkeleton />
            </div>
          </Section>
          <Section id="sheet">
            <div className="col gap-24">
              <div className="field">
                <span className="label">점수 척도</span>
                <Skeleton width={86} height={32} radius="md" />
              </div>
              <div className="col gap-12">
                {SHEET_OPTIONS.map(option => (
                  <span key={option} className="row gap-8 b2 m">
                    <Skeleton width={34} height={20} radius="md" />
                    {option}
                  </span>
                ))}
              </div>
              <div className="field">
                <span className="label">미리보기 · {STAGES[0]}</span>
                <div className="ptable">
                  {SCORE_ROWS.map(width => (
                    <div key={width} className="prow">
                      <span className="pname">
                        <Skeleton width={width} />
                      </span>
                      <Skeleton width={204} height={28} radius="md" />
                    </div>
                  ))}
                  <div className="prow">
                    <span className="pname">종합 의견</span>
                    <div className="col fill">
                      <Skeleton height={32} radius="md" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Section>
        </div>
      </div>
    </div>
  )
}
