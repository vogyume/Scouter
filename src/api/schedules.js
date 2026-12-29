// 면접 일정 · PUT /interview-schedules
export const schedulesApi = update => ({
  // changes: { 지원자: { at, place } }. 값이 비면 일정·장소를 지운다
  save: changes => update(s => Object.entries(changes).forEach(([id, v]) => {
    const a = s.applicants.find(x => x.id === id)
    if (v.at) a.interviewAt = v.at; else delete a.interviewAt
    if (v.place.trim()) a.interviewPlace = v.place.trim(); else delete a.interviewPlace
  })),
})
