import { newId } from './list.js'

// 메모와 답글. 서류·과제 평가, 질문지 설계, 면접이 같은 규칙을 쓴다
export const newMemo = (prefix, author, text) => ({ id: newId(prefix), author, time: '방금', text, replies: [] })
export const newReply = (author, text) => ({ id: newId('r'), author, time: '방금', text })
export const memoCount = list => (list || []).filter(c => !c.deleted).length

// 수정과 삭제. replyIndex가 없으면 메모, 있으면 그 답글
const pick = (list, memoId, replyIndex) => { const c = list.find(x => x.id === memoId); return replyIndex == null ? c : c.replies[replyIndex] }
export const editMemo = (list, memoId, replyIndex, text) => Object.assign(pick(list, memoId, replyIndex), { text, edited: true })
export const removeMemo = (list, memoId, replyIndex) => {
  const i = list.findIndex(x => x.id === memoId)
  if (replyIndex != null) list[i].replies.splice(replyIndex, 1)
  else if (list[i].replies?.length) { list[i].deleted = true; list[i].text = '' } // 답글이 있으면 답글은 남긴다
  else return list.splice(i, 1)
  if (list[i].deleted && !list[i].replies.length) list.splice(i, 1)
}
