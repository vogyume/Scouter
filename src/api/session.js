import * as M from '../data/mock.js'

// 로그인한 사람과 학기 정보
// API 연결: 로그인 응답으로 바꾼다 (GET /me, GET /semesters)
export const session = {
  me: M.ME,
  evaluators: M.evaluators, // 나를 뺀 같은 파트 평가자
  semester: M.CURRENT_SEMESTER,
  semesters: M.SEMESTERS,
}

export const sessionApi = update => ({
  // 시안 확인용 권한 전환 (Admin · HM)
  toggleRole: () => update(s => { s.role = s.role === 'Admin' ? 'HM' : 'Admin' }),
})
