import * as M from '../data/mock.js'
import { NEXT_STAGE, UNDECIDED_STATUS } from '../constants/recruiting.js'

// API 연결: GET /applicants?semester=:semester (지난 학기, 조회 전용)
export const getPastApplicants = semester => M.pastApplicants[semester]

const find = (s, id) => s.applicants.find(x => x.id === id)

export const applicantsApi = update => ({
  // 합격이면 다음 전형으로 넘어간다 · POST /applicants/:id/stages/:stage/decision
  decide: (id, stage, pass) => update(s => {
    const a = find(s, id), next = NEXT_STAGE[stage]
    a.status[stage] = pass ? '합격' : '불합격'
    if (pass) { a.stage = next.stage; a.status[next.stage] = next.status }
  }),
  // DELETE /applicants/:id/stages/:stage/decision
  undoDecision: (id, stage) => update(s => {
    const a = find(s, id)
    a.status[stage] = UNDECIDED_STATUS[stage]; a.stage = stage; delete a.status[NEXT_STAGE[stage].stage]
  }),
  // 서류 문항별 배점 · PUT /forms/서류/scores
  saveDocMax: max => update(s => { s.docMax = Object.fromEntries(Object.entries(max).map(([k, v]) => [k, Number(v) || 0])) }),
})
