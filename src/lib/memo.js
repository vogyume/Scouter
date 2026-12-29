import { newId } from './list.js'

export const newMemo = (prefix, author, text) => ({ id: newId(prefix), author, time: '방금', text, replies: [] })
export const newReply = (author, text) => ({ id: newId('r'), author, time: '방금', text })
export const memoCount = list => (list || []).filter(c => !c.deleted).length

// replyIndex가 있으면 답글, 없으면 메모
const pick = (list, memoId, replyIndex) => {
  const memo = list.find(x => x.id === memoId)
  return replyIndex == null ? memo : memo.replies[replyIndex]
}
export const editMemo = (list, memoId, replyIndex, text) =>
  Object.assign(pick(list, memoId, replyIndex), { text, edited: true })
export const removeMemo = (list, memoId, replyIndex) => {
  const index = list.findIndex(x => x.id === memoId)
  const memo = list[index]
  if (replyIndex != null) memo.replies.splice(replyIndex, 1)
  else if (memo.replies?.length) {
    // 답글이 있으면 메모 본문만 지운다
    memo.deleted = true
    memo.text = ''
  } else return list.splice(index, 1)
  if (memo.deleted && !memo.replies.length) list.splice(index, 1)
}
