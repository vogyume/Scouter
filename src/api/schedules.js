// PUT /interview-schedules
export const schedulesApi = update => ({
  // changes: { [지원자 id]: { at, place } }, 빈 값은 삭제
  save: changes =>
    update(state =>
      Object.entries(changes).forEach(([id, v]) => {
        const applicant = state.applicants.find(x => x.id === id)
        if (v.at) applicant.interviewAt = v.at
        else delete applicant.interviewAt
        if (v.place.trim()) applicant.interviewPlace = v.place.trim()
        else delete applicant.interviewPlace
      }),
    ),
})
