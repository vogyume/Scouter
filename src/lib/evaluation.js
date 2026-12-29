const num = v => Number(v) || 0
export const average = list => (list.length ? Math.round(list.reduce((s, v) => s + num(v), 0) / list.length) : 0)
export const sumMax = questions => questions.reduce((s, q) => s + num(q.max), 0)
export const sumScores = scores => Object.values(scores).reduce((s, v) => s + num(v), 0)
export const sumByQuestions = (questions, scores) => questions.reduce((s, q) => s + num(scores?.[q.id]), 0)

// 서류·과제 평가 저장 키
export const evalKey = (applicantId, stage) => (stage === '과제' ? `${applicantId}_과제` : applicantId)
export const emptyDocEval = () => ({ scores: {}, notes: {}, summary: '', result: '', submitted: false })
export const emptyInterviewEval = () => ({ scores: {}, result: '', summary: '', submitted: false })

export const docEvalOf = (state, applicantId, stage, member) =>
  (state.docEvals[evalKey(applicantId, stage)] || {})[member]
// 배점이 있는 문항과 결과를 모두 입력해야 제출할 수 있다
export const canSubmitDocEval = (scored, mine) =>
  scored.every(q => mine.scores[q.id] !== '' && mine.scores[q.id] != null && mine.scores[q.id] <= q.max) && mine.result
// 배점을 넘긴 첫 질문
export const overMaxQuestion = (questions, scores) => questions.find(q => num(scores[q.id]) > num(q.max))
export const shortResult = r => (r || '').replace(/^(서류|과제)\s*/, '') // '서류 합격' → '합격'
export const resultColor = r => (r?.includes('불합격') ? 'grey' : r === '보류' ? 'yellow' : 'violet') // 결과 배지 색
