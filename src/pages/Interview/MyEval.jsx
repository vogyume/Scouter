import { useStore } from '../../store/useStore.js'
import { overMaxQuestion, sumScores } from '../../lib/evaluation.js'
import { Button, ScoreInput, Select } from '../../components/ui/index.js'

// 점수는 현재 질문에 매긴다
export default function MyEval({ applicantId, questions, question, mine }) {
  const { api, toast } = useStore()
  const submit = () => {
    const over = overMaxQuestion(questions, mine.scores)
    if (over) return toast(`점수가 배점을 넘은 질문이 있어요: ${over.text}`)
    api.interviews.submitEval(applicantId)
    toast('내 평가를 제출했어요')
  }
  return (
    <>
      <div className="col gap-12">
        <h2 className="h7">점수</h2>
        {question.max > 0 ? (
          <span className="row gap-6 b2 c-subtle">
            <ScoreInput
              label="점수"
              value={mine.scores[question.id]}
              max={question.max}
              disabled={mine.submitted}
              onChange={v => api.interviews.setScore(applicantId, question.id, v)}
            />
            / {question.max}점
          </span>
        ) : (
          <span className="b2 c-subtle">배점이 없는 질문이에요</span>
        )}
      </div>
      <div className="stat-row">
        <span className="fill r">내 점수 합계</span>
        <span className="c-violet m">{sumScores(mine.scores)} / 100점</span>
      </div>
      <div className="col gap-12">
        <h2 className="h7">평가 결과</h2>
        <Select
          label="평가 결과"
          value={mine.result}
          placeholder="합격 / 보류 / 불합격"
          options={['합격', '보류', '불합격']}
          onChange={v => !mine.submitted && api.interviews.setResult(applicantId, v)}
        />
      </div>
      <div className="col gap-12">
        <h2 className="h7">총평</h2>
        <textarea
          className="textarea"
          aria-label="총평"
          placeholder="기록을 참고해 총평을 작성해주세요."
          disabled={mine.submitted}
          value={mine.summary}
          onChange={e => api.interviews.setSummary(applicantId, e.target.value)}
        />
      </div>
      {mine.submitted ? (
        <Button block onClick={() => api.interviews.reopenEval(applicantId)}>
          내 평가 수정
        </Button>
      ) : (
        <Button block variant="primary" disabled={!mine.result || !mine.summary.trim()} onClick={submit}>
          내 평가 제출
        </Button>
      )}
    </>
  )
}
