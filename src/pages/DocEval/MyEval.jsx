import { useStore } from '../../store/useStore.js'
import { canSubmitDocEval, sumByQuestions } from '../../lib/evaluation.js'
import { Badge, Button, ScoreInput, Select } from '../../components/ui/index.js'

export default function MyEval({ applicantId, stage, questions, mine }) {
  const { api, toast } = useStore()
  const scored = questions.filter(q => q.max > 0)
  return (
    <>
      {scored.map(q => (
        <div key={q.id} className="col gap-16">
          <div className="row gap-12 items-start px-4">
            <h2 className="b1l sb fill">{q.title}</h2>
            <span className="row gap-8 b2 nowrap">
              <ScoreInput
                label={`${q.title} 점수`}
                value={mine.scores[q.id]}
                max={q.max}
                disabled={mine.submitted}
                onChange={v => api.docEvals.setScore(applicantId, stage, q.id, v)}
              />
              / {q.max}
            </span>
          </div>
          <div className="card clip">
            <textarea
              className="textarea eval-note"
              aria-label={`${q.title} 평가 내용`}
              placeholder="평가 내용을 입력해 주세요"
              disabled={mine.submitted}
              value={mine.notes[q.id] || ''}
              onChange={e => api.docEvals.setNote(applicantId, stage, q.id, e.target.value)}
            />
          </div>
        </div>
      ))}
      <div className="col gap-16">
        <div className="row gap-8 px-4">
          <h2 className="h7 fill">총평</h2>
          <Badge>{sumByQuestions(questions, mine.scores)}점</Badge>
          <Select
            label="평가 결과"
            size="sm"
            width={120}
            value={mine.result}
            placeholder="결과 선택"
            options={[`${stage} 합격`, `${stage} 불합격`]}
            onChange={v => !mine.submitted && api.docEvals.setResult(applicantId, stage, v)}
          />
        </div>
        <textarea
          className="textarea eval-note bordered"
          aria-label="총평"
          placeholder="총평을 작성해주세요"
          disabled={mine.submitted}
          value={mine.summary}
          onChange={e => api.docEvals.setSummary(applicantId, stage, e.target.value)}
        />
      </div>
      <div>
        {mine.submitted ? (
          <Button block onClick={() => api.docEvals.reopen(applicantId, stage)}>
            내 평가 수정하기
          </Button>
        ) : (
          <Button
            block
            variant="primary"
            disabled={!canSubmitDocEval(scored, mine)}
            onClick={() => {
              api.docEvals.submit(applicantId, stage)
              toast('내 평가를 제출했어요')
            }}
          >
            내 평가 제출하기
          </Button>
        )}
      </div>
    </>
  )
}
