import { isDecided, ivStatus } from './interview.js'
import { docEvalOf } from './evaluation.js'

// 지원자 목록 규칙
export const statusOf = (state, a, stage) => stage === '면접' ? ivStatus(state, a) : a.status[stage]

export const filterApplicants = (state, list, { stage, name, part, status }) => list
  .filter(a => a.status[stage])
  .filter(a => !name || a.name.includes(name))
  .filter(a => stage === '면접' || !part || a.part === part)
  .filter(a => !status || statusOf(state, a, stage) === status)
  .sort((x, y) => isDecided(x.status[stage]) - isDecided(y.status[stage])) // 결과가 정해진 지원자는 맨 아래로

// 행 버튼: 문구와 눌렀을 때 갈 곳
export const rowAction = (state, a, stage, me) => stage === '면접' ? interviewAction(state, a, me)
  : { label: docEvalLabel(state, a, stage, me), to: `/applicants/${a.id}/eval/${stage}` }

// 서류·과제: 내 평가 제출 전 → 평가하기, 제출 후 → 평가 수정, 결과 확정 → 평가 보기
const docEvalLabel = (state, a, stage, me) => {
  if (isDecided(a.status[stage])) return '평가 보기'
  return docEvalOf(state, a.id, stage, me)?.submitted ? '평가 수정' : '평가하기'
}

// 면접: 질문지 저장 전 → 질문지 설계, 저장 후 → 면접 진행, 면접 종료 후 → 면접 평가, 내 평가 제출 후 → 평가 수정, 결과 확정 → 평가 보기
const interviewAction = (state, a, me) => {
  const record = state.records[a.id], to = `/applicants/${a.id}/interview`
  if (isDecided(a.status.면접)) return { label: '평가 보기', to }
  if (record?.evals?.[me]?.submitted) return { label: '평가 수정', to }
  if (record?.ended) return { label: '면접 평가', to }
  if (state.questionnaireSaved[a.id] || record) return { label: '면접 진행', to }
  return { label: '질문지 설계', to: `/applicants/${a.id}/questionnaire` }
}

// 행 버튼 색: [평가 수정]만 회색, 나머지는 보라. 결과가 정해진 행은 .decided 스타일로 흐려진다
export const actionVariant = (label, decided) => decided || label === '평가 수정' ? 'secondary' : 'subprimary'
