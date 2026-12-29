import { editMemo, newMemo, newReply, removeMemo } from '../lib/memo.js'
import { evalKey } from '../lib/evaluation.js'

// 메모 동작 묶음. ref는 메모가 달린 곳, listOf(s, ref)는 그 메모 목록(배열)을 돌려준다
export const memoActions = (update, me, prefix, listOf) => ({
  add: (ref, text) => update(s => { listOf(s, ref).push(newMemo(prefix, me, text)) }),
  reply: (ref, memoId, text) => update(s => { listOf(s, ref).find(c => c.id === memoId).replies.push(newReply(me, text)) }),
  edit: (ref, memoId, replyIndex, text) => update(s => { editMemo(listOf(s, ref), memoId, replyIndex, text) }),
  remove: (ref, memoId, replyIndex) => update(s => { removeMemo(listOf(s, ref), memoId, replyIndex) }),
})

// 서류·과제 답변에 다는 메모 (평가 화면과 질문지 설계가 함께 쓴다). ref: { id, stage, questionId }
// /applicants/:id/answers/:stage/:questionId/memos
export const docMemosApi = (update, { me }) => memoActions(update, me, 'c', (s, { id, stage, questionId }) => {
  const memos = s.docComments[evalKey(id, stage)] ??= {}
  return memos[questionId] ??= []
})
