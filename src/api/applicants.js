import * as mock from '../data/mock.js'
import { NEXT_STAGE, UNDECIDED_STATUS } from '../constants/recruiting.js'

// GET /applicants?semester=:semester
export const getPastApplicants = semester => mock.pastApplicants[semester]

const find = (s, id) => s.applicants.find(x => x.id === id)

export const applicantsApi = update => ({
  // POST /applicants/:id/stages/:stage/decision
  decide: (id, stage, pass) =>
    update(state => {
      const applicant = find(state, id)
      const next = NEXT_STAGE[stage]
      applicant.status[stage] = pass ? '합격' : '불합격'
      if (pass) {
        applicant.stage = next.stage
        applicant.status[next.stage] = next.status
      }
    }),
  // DELETE /applicants/:id/stages/:stage/decision
  undoDecision: (id, stage) =>
    update(state => {
      const applicant = find(state, id)
      applicant.status[stage] = UNDECIDED_STATUS[stage]
      applicant.stage = stage
      delete applicant.status[NEXT_STAGE[stage].stage]
    }),
  // PUT /forms/서류/scores
  saveDocMax: max =>
    update(state => {
      state.docMax = Object.fromEntries(Object.entries(max).map(([k, v]) => [k, Number(v) || 0]))
    }),
})
