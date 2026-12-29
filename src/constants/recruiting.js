export const STAGES = ['서류', '과제', '면접', '인큐베이팅']
export const PARTS = ['디자인', '마케팅', 'HR', 'PM']
// 면접 일정 달력의 파트 색
export const PART_COLORS = {
  회계: '#f5b53d',
  HR: '#f5a623',
  마케팅: '#3fa7b5',
  리걸: '#8b95a1',
  PM: '#f04452',
  백엔드: '#5b4dff',
  안드로이드: '#2fae72',
  iOS: '#f08c2e',
  프론트엔드: '#3182f6',
  디자인: '#b45be0',
}
export const INTERVIEW_MINS = 60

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
