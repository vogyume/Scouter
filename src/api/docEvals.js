import { emptyDocEval, evalKey } from '../lib/evaluation.js'

// 서류·과제 내 평가 · /applicants/:id/evaluations/:stage/me
// TODO: 서버 연결 시 임시 저장(PATCH)과 제출(POST) 분리
export const docEvalsApi = (update, { me }) => {
  const edit = (id, stage, fn) =>
    update(state => {
      const evals = (state.docEvals[evalKey(id, stage)] ??= {})
      fn((evals[me] ??= emptyDocEval()))
    })
  return {
    setScore: (id, stage, questionId, score) =>
      edit(id, stage, evaluation => {
        evaluation.scores[questionId] = score
      }),
    setNote: (id, stage, questionId, note) =>
      edit(id, stage, evaluation => {
        evaluation.notes[questionId] = note
      }),
    setResult: (id, stage, result) =>
      edit(id, stage, evaluation => {
        evaluation.result = result
      }),
    setSummary: (id, stage, summary) =>
      edit(id, stage, evaluation => {
        evaluation.summary = summary
      }),
    submit: (id, stage) =>
      edit(id, stage, evaluation => {
        evaluation.submitted = true
      }),
    reopen: (id, stage) =>
      edit(id, stage, evaluation => {
        evaluation.submitted = false
      }),
  }
}
