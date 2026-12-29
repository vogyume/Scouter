import { editMemo, newMemo, newReply, removeMemo } from '../lib/memo.js'
import { evalKey } from '../lib/evaluation.js'

// ref: 메모 위치, listOf(state, ref): 그 위치의 메모 배열
export const memoActions = (update, me, prefix, listOf) => ({
  add: (ref, text) =>
    update(state => {
      listOf(state, ref).push(newMemo(prefix, me, text))
    }),
  reply: (ref, memoId, text) =>
    update(state => {
      listOf(state, ref)
        .find(c => c.id === memoId)
        .replies.push(newReply(me, text))
    }),
  edit: (ref, memoId, replyIndex, text) =>
    update(state => {
      editMemo(listOf(state, ref), memoId, replyIndex, text)
    }),
  remove: (ref, memoId, replyIndex) =>
    update(state => {
      removeMemo(listOf(state, ref), memoId, replyIndex)
    }),
})

// 서류·과제 답변 메모. ref: { id, stage, questionId }
// /applicants/:id/answers/:stage/:questionId/memos
export const docMemosApi = (update, { me }) =>
  memoActions(update, me, 'c', (state, { id, stage, questionId }) => {
    const memos = (state.docComments[evalKey(id, stage)] ??= {})
    return (memos[questionId] ??= [])
  })
