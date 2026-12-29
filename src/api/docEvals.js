import { emptyDocEval, evalKey } from '../lib/evaluation.js'

// 서류·과제 내 평가 · /applicants/:id/evaluations/:stage/me
// 지금은 입력할 때마다 저장한다. 서버에 붙일 때는 입력 중 임시 저장(PATCH)과 제출(POST)을 나누면 된다
export const docEvalsApi = (update, { me }) => {
  const edit = (id, stage, fn) => update(s => {
    const evals = s.docEvals[evalKey(id, stage)] ??= {}
    fn(evals[me] ??= emptyDocEval())
  })
  return {
    setScore: (id, stage, questionId, score) => edit(id, stage, e => { e.scores[questionId] = score }),
    setNote: (id, stage, questionId, note) => edit(id, stage, e => { e.notes[questionId] = note }),
    setResult: (id, stage, result) => edit(id, stage, e => { e.result = result }),
    setSummary: (id, stage, summary) => edit(id, stage, e => { e.summary = summary }),
    submit: (id, stage) => edit(id, stage, e => { e.submitted = true }),
    reopen: (id, stage) => edit(id, stage, e => { e.submitted = false }),
  }
}
