import { emptyInterviewEval } from '../lib/evaluation.js'
import { emptyRecord, firstQuestionId, sectionsOf } from '../lib/interview.js'
import { newId } from '../lib/list.js'
import { clock } from '../lib/date.js'
import { memoActions } from './memos.js'

const sectionsIn = (s, id) => sectionsOf(s, s.applicants.find(x => x.id === id))
// 면접 기록이 없으면 첫 질문에서 시작하는 기록을 만든다
const recordOf = (s, id) => s.records[id] ??= emptyRecord(firstQuestionId(sectionsIn(s, id)))

// 면접 진행과 면접 평가 · /applicants/:id/interview
export const interviewsApi = (update, { me }) => {
  const edit = (id, fn) => update(s => fn(recordOf(s, id), s))
  const editEval = (id, fn) => edit(id, r => fn(r.evals[me] ??= emptyInterviewEval()))
  return {
    // 면접 화면에 들어오면 시작한 것으로 본다 (심사 상태: 진행 중) · POST …/start
    start: id => edit(id, () => {}),
    // 지금 묻는 질문 옮기기. 순서대로 묻지 않을 수 있어 다녀온 질문을 따로 남긴다 · PATCH …/current
    goTo: (id, questionId) => edit(id, r => { r.seen = [...new Set([...(r.seen || []), r.cur])]; r.cur = questionId }),
    // 끝낼 때 쓴 질문지를 기록에 남긴다 · POST …/end
    end: id => edit(id, (r, s) => { r.ended = true; r.sections = structuredClone(sectionsIn(s, id)) }),
    // 빈 값이면 미할당 · PUT …/questions/:questionId/asker
    setAsker: (id, questionId, memberId) => edit(id, r => { (r.askers ??= {})[questionId] = memberId }),
    // 면접관 채팅 · POST …/chat (실시간 연결이 필요한 곳)
    sendChat: (id, text) => edit(id, r => { (r.chat ??= []).push({ id: newId('ch'), author: me, time: clock(), text }) }),
    // 질문별 메모. ref: { id, questionId } · …/questions/:questionId/memos
    memos: memoActions(update, me, 'ic', (s, { id, questionId }) => recordOf(s, id).comments[questionId] ??= []),
    // 내 평가 · …/evaluations/me
    setScore: (id, questionId, score) => editEval(id, e => { e.scores[questionId] = score }),
    setResult: (id, result) => editEval(id, e => { e.result = result }),
    setSummary: (id, summary) => editEval(id, e => { e.summary = summary }),
    submitEval: id => editEval(id, e => { e.submitted = true }),
    reopenEval: id => editEval(id, e => { e.submitted = false }),
  }
}
