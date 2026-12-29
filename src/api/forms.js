import * as M from '../data/mock.js'

// 지원서·과제 문항과 답변 읽기
// API 연결: GET /forms/:stage, GET /applicants/:id/answers/:stage
export const getQuestions = (state, stage) => stage === '과제' ? M.taskQuestions
  : M.docQuestions.map(q => ({ ...q, max: state.docMax?.[q.id] ?? q.max }))

// 시안에서는 모든 지원자가 같은 예시 답변을 쓴다
export const getAnswers = (applicantId, stage) => stage === '과제' ? M.taskAnswer : M.docAnswer
