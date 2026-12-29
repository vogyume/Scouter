import { useStore } from '../../store.jsx'
import { canSubmitDocEval, sumByQuestions } from '../../lib/evaluation.js'
import { Badge, Button, ScoreInput, Select } from '../../components/ui.jsx'

export default function MyEval({ applicantId, stage, questions, mine }) {
  const { api, toast } = useStore()
  const scored = questions.filter(q => q.max > 0)
  return (
    <>
      {scored.map(q => (
        <div key={q.id} className="col gap-16">
          <div className="row gap-12" style={{ alignItems: 'flex-start', padding: '0 4px' }}>
            <span className="b1l sb fill">{q.title}</span>
            <span className="row gap-8 b2 nowrap"><ScoreInput value={mine.scores[q.id]} max={q.max} disabled={mine.submitted} onChange={v => api.docEvals.setScore(applicantId, stage, q.id, v)} />/ {q.max}</span>
          </div>
          <div className="card" style={{ overflow: 'hidden' }}>
            <textarea className="textarea eval-note" placeholder="평가 내용을 입력해 주세요" disabled={mine.submitted}
              value={mine.notes[q.id] || ''} onChange={e => api.docEvals.setNote(applicantId, stage, q.id, e.target.value)} />
          </div>
        </div>
      ))}
      <div className="col gap-16">
        <div className="row gap-8" style={{ padding: '0 4px' }}><span className="h7 fill">총평</span><Badge>{sumByQuestions(questions, mine.scores)}점</Badge>
          <Select size="sm" width={120} value={mine.result} placeholder="결과 선택" options={[`${stage} 합격`, `${stage} 불합격`]} onChange={v => !mine.submitted && api.docEvals.setResult(applicantId, stage, v)} /></div>
        <textarea className="textarea eval-note bordered" placeholder="총평을 작성해주세요" disabled={mine.submitted} value={mine.summary} onChange={e => api.docEvals.setSummary(applicantId, stage, e.target.value)} />
      </div>
      <div>
        {mine.submitted
          ? <Button block onClick={() => api.docEvals.reopen(applicantId, stage)}>내 평가 수정하기</Button>
          : <Button block variant="primary" disabled={!canSubmitDocEval(scored, mine)} onClick={() => { api.docEvals.submit(applicantId, stage); toast('내 평가를 제출했어요') }}>내 평가 제출하기</Button>}
      </div>
    </>
  )
}
