import * as mock from '../data/mock.js'

// GET /me, GET /semesters
export const session = {
  me: mock.ME,
  evaluators: mock.evaluators, // 본인 제외
  semester: mock.CURRENT_SEMESTER,
  semesters: mock.SEMESTERS,
}

export const sessionApi = update => ({
  // 시안 확인용 권한 전환
  toggleRole: () =>
    update(state => {
      state.role = state.role === 'Admin' ? 'HM' : 'Admin'
    }),
})
