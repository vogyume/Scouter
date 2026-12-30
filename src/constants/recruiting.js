export const STAGES = ['서류', '과제', '면접', '인큐베이팅']
export const PARTS = ['디자인', '마케팅', 'HR', 'PM']
// 면접 일정 달력의 파트 색
export const PART_COLORS = {
  회계: 'var(--yellow-500)',
  HR: 'var(--orange-400)',
  마케팅: 'var(--teal-500)',
  리걸: 'var(--grey-500)',
  PM: 'var(--red-500)',
  백엔드: 'var(--violet-500)',
  안드로이드: 'var(--green-500)',
  iOS: 'var(--orange-600)',
  프론트엔드: 'var(--blue-500)',
  디자인: 'var(--purple-400)',
}
export const INTERVIEW_MINS = 60
// 면접 배점 항목
export const SCORE_LABELS = { culture: '컬처핏 질문', part: '파트 공통 질문', personal: '개인 질문' }

// 전형별 심사 상태
// 서류: 심사 중 → 합격/불합격
// 과제: 공지 전 → 제출 대기 → 제출 완료 → 합격/불합격
// 면접: 진행 전 → 진행 중 → 심사 대기 → 심사 중 → 합격/불합격 (lib/interview.js에서 계산)
// 인큐베이팅: 인큐베이팅 중 → 멤버 등록 완료/인큐베이팅 탈락
export const STATUS_OPTS = {
  서류: ['심사 중', '합격', '불합격'],
  과제: ['공지 전', '제출 대기', '제출 완료', '합격', '불합격'],
  면접: ['진행 전', '진행 중', '심사 대기', '심사 중', '합격', '불합격'],
  인큐베이팅: ['인큐베이팅 중', '멤버 등록 완료', '인큐베이팅 탈락'],
}
// 과제는 제출 완료 후 평가할 수 있다
export const TASK_READY = ['제출 완료', '합격', '불합격']

// 합격 시 다음 전형과 첫 상태
export const NEXT_STAGE = {
  서류: { stage: '과제', status: '공지 전' },
  과제: { stage: '면접', status: '진행 전' },
  면접: { stage: '인큐베이팅', status: '인큐베이팅 중' },
}
// 합불 취소 시 돌아가는 상태
export const UNDECIDED_STATUS = { 서류: '심사 중', 과제: '제출 완료', 면접: '진행 전' }

export const EVAL_TABS = ['내 평가', '다른 평가자 평가', '결과 결정']
// 컬처핏 최소 선택 수
export const MIN_CULTURE = 2
