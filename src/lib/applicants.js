import { isDecided, ivStatus } from './interview.js'
import { docEvalOf } from './evaluation.js'

export const statusOf = (state, applicant, stage) =>
  stage === '면접' ? ivStatus(state, applicant) : applicant.status[stage]

export const filterApplicants = (state, list, { stage, name, part, status }) =>
  list
    .filter(applicant => applicant.status[stage])
    .filter(applicant => !name || applicant.name.includes(name))
    .filter(applicant => stage === '면접' || !part || applicant.part === part)
    .filter(applicant => !status || statusOf(state, applicant, stage) === status)
    .sort((x, y) => isDecided(x.status[stage]) - isDecided(y.status[stage])) // 결과가 정해진 지원자는 맨 아래로

// 행 버튼의 문구와 이동 경로
export const rowAction = (state, applicant, stage, me) =>
  stage === '면접'
    ? interviewAction(state, applicant, me)
    : { label: docEvalLabel(state, applicant, stage, me), to: `/applicants/${applicant.id}/eval/${stage}` }

// 평가하기 → (제출) 평가 수정 → (결과 확정) 평가 보기
const docEvalLabel = (state, applicant, stage, me) => {
  if (isDecided(applicant.status[stage])) return '평가 보기'
  return docEvalOf(state, applicant.id, stage, me)?.submitted ? '평가 수정' : '평가하기'
}

// 질문지 설계 → (저장) 면접 진행 → (종료) 면접 평가 → (제출) 평가 수정 → (결과 확정) 평가 보기
const interviewAction = (state, applicant, me) => {
  const record = state.records[applicant.id]
  const to = `/applicants/${applicant.id}/interview`
  if (isDecided(applicant.status.면접)) return { label: '평가 보기', to }
  if (record?.evals?.[me]?.submitted) return { label: '평가 수정', to }
  if (record?.ended) return { label: '면접 평가', to }
  if (state.questionnaireSaved[applicant.id] || record) return { label: '면접 진행', to }
  return { label: '질문지 설계', to: `/applicants/${applicant.id}/questionnaire` }
}

export const actionVariant = (label, decided) => (decided || label === '평가 수정' ? 'secondary' : 'subprimary')
