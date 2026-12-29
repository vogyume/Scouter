import * as mock from '../data/mock.js'

// GET /forms/:stage, GET /applicants/:id/answers/:stage
export const getQuestions = (state, stage) =>
  stage === '과제' ? mock.taskQuestions : mock.docQuestions.map(q => ({ ...q, max: state.docMax?.[q.id] ?? q.max }))

// 예시 답변은 모든 지원자가 같다
export const getAnswers = (applicantId, stage) => (stage === '과제' ? mock.taskAnswer : mock.docAnswer)
