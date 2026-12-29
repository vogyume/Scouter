import { useStore } from '../../store/useStore.js'
import { Button, ScoreInput } from '../../components/ui/index.js'
import { MIN_CULTURE } from '../../constants/recruiting.js'

const SCORE_LABELS = { culture: '컬처핏 질문', part: '파트 공통 질문', personal: '개인 질문' }

export default function ScoringPanel({ scoring, locked, cultureShort }) {
  const { api, toast } = useStore()
  const total = scoring.culture + scoring.part + scoring.personal
  const valid = total === 100
  const renderInput = (key, label) => (
    <ScoreInput
      label={label}
      value={scoring[key]}
      max={100}
      disabled={locked}
      onChange={score => api.commonQuestions.setScoring(key, score)}
    />
  )
  return (
    <section className="panel side-panel gap-24">
      <div className="col gap-16">
        <h2 className="h7 px-4">배점 설정</h2>
        <div className="col score-table">
          {Object.entries(SCORE_LABELS).map(([key, label]) => (
            <div key={key} className="row h-48">
              <span className="fill">{label}</span>
              <span className="row gap-8 b2 c-muted">{renderInput(key, label)}점</span>
            </div>
          ))}
          <div className="hr my-4" />
          <div className="row sb h-48">
            <span className="fill">총점</span>
            <span className={valid ? 'c-violet' : 'c-red'}>{total} / 100점</span>
          </div>
          <div className="row h-48">
            <span className="fill sb">합격 기준</span>
            <span className="row gap-8 b2 c-muted">{renderInput('pass', '합격 기준')}점 이상</span>
          </div>
        </div>
        {!valid && <span className="cap c-red">총점이 100점이 되도록 맞춰주세요.</span>}
      </div>
      <div className="sticky-bottom col gap-12">
        {cultureShort && !locked && (
          <span className="b2 c-red text-center">컬처핏 질문을 {MIN_CULTURE}개 이상 선택해 주세요.</span>
        )}
        <Button
          block
          variant="primary"
          disabled={locked || !valid || cultureShort}
          onClick={() => toast('공통 질문과 배점을 저장했어요')}
        >
          저장
        </Button>
      </div>
    </section>
  )
}
