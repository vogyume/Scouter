import { resultColor } from '../lib/evaluation.js'
import { Badge, Button } from './ui/index.js'

// '결과 결정' 탭 (서류·과제·면접 공용)
// results: 제출된 평가 결과, options: 집계할 결과 종류
export default function DecisionPanel({
  stage,
  results,
  options,
  evaluatorCount,
  average,
  max,
  finalResult,
  rejected,
  onDecide,
  onUndo,
}) {
  return (
    <>
      <div className="col gap-12">
        <h2 className="h7">평가 현황</h2>
        <div className="stat-row">
          <span className="fill r">제출한 평가자</span>
          <span className="c-violet m">
            {results.length} / {evaluatorCount}명
          </span>
        </div>
        <div className="stat-row">
          <span className="fill r">평균 점수</span>
          <span className="c-violet m">
            {average} / {max}점
          </span>
        </div>
        <div className="row gap-6">
          {options.map(r => (
            <Badge key={r} color={resultColor(r)}>
              {r} {results.filter(x => x === r).length}
            </Badge>
          ))}
        </div>
      </div>
      <div className="sticky-bottom">
        {finalResult ? (
          <div className="col gap-12">
            <div className="row b1">
              <span className="fill r">최종 결과</span>
              <span className={`${rejected ? 'c-muted' : 'c-violet'} m`}>{finalResult}</span>
            </div>
            <Button block onClick={onUndo}>
              결과 수정
            </Button>
          </div>
        ) : (
          <div className="col gap-8">
            <span className="b1 c-subtle">최종 {stage} 결과를 골라주세요</span>
            <div className="row gap-8">
              <Button className="fill" onClick={() => onDecide(true)}>
                합격
              </Button>
              <Button className="fill" onClick={() => onDecide(false)}>
                불합격
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
