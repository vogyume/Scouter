import { emptyInterviewEval } from '../lib/evaluation.js'
import { emptyRecord, firstQuestionId, sectionsOf } from '../lib/interview.js'
import { newId } from '../lib/list.js'
import { clock } from '../lib/date.js'
import { memoActions } from './memos.js'

const sectionsIn = (state, id) => {
  const applicant = state.applicants.find(a => a.id === id)
  return sectionsOf(state, applicant)
}
const recordOf = (state, id) => (state.records[id] ??= emptyRecord(firstQuestionId(sectionsIn(state, id))))

// 면접 진행·평가 · /applicants/:id/interview
export const interviewsApi = (update, { me }) => {
  const edit = (id, fn) => update(state => fn(recordOf(state, id), state))
  const editEval = (id, fn) => edit(id, record => fn((record.evals[me] ??= emptyInterviewEval())))
  return {
    // POST …/start · 기록이 생기면 '진행 중'
    start: id => edit(id, () => {}),
    // PATCH …/current · 질문을 건너뛸 수 있어 다녀온 질문을 seen에 남긴다
    goTo: (id, questionId) =>
      edit(id, record => {
        record.seen = [...new Set([...(record.seen || []), record.cur])]
        record.cur = questionId
      }),
    // POST …/end · 당시 질문지를 기록에 남긴다
    end: id =>
      edit(id, (record, state) => {
        record.ended = true
        record.sections = structuredClone(sectionsIn(state, id))
      }),
    // PUT …/questions/:questionId/asker
    setAsker: (id, questionId, memberId) =>
      edit(id, record => {
        ;(record.askers ??= {})[questionId] = memberId
      }),
    // POST …/chat · 실시간 연결 필요
    sendChat: (id, text) =>
      edit(id, record => {
        ;(record.chat ??= []).push({ id: newId('ch'), author: me, time: clock(), text })
      }),
    // …/questions/:questionId/memos · ref: { id, questionId }
    memos: memoActions(
      update,
      me,
      'ic',
      (state, { id, questionId }) => (recordOf(state, id).comments[questionId] ??= []),
    ),
    // …/evaluations/me
    setScore: (id, questionId, score) =>
      editEval(id, evaluation => {
        evaluation.scores[questionId] = score
      }),
    setResult: (id, result) =>
      editEval(id, evaluation => {
        evaluation.result = result
      }),
    setSummary: (id, summary) =>
      editEval(id, evaluation => {
        evaluation.summary = summary
      }),
    submitEval: id =>
      editEval(id, evaluation => {
        evaluation.submitted = true
      }),
    reopenEval: id =>
      editEval(id, evaluation => {
        evaluation.submitted = false
      }),
  }
}
