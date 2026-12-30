export const isDecided = status => status === '합격' || status === '불합격'

// 종료된 면접의 질문지는 보기 전용
export const isClosed = (state, applicant) => !!state.records[applicant.id]?.ended || isDecided(applicant.status.면접)

// 진행 전 → 진행 중 → 심사 대기 → 심사 중 → 합격/불합격
export function ivStatus(state, applicant) {
  const status = applicant.status.면접
  if (isDecided(status)) return status
  if (!state.records[applicant.id]) return '진행 전'
  if (!state.records[applicant.id].ended) return '진행 중'
  return Object.values(state.records[applicant.id].evals || {}).some(e => e?.submitted) ? '심사 중' : '심사 대기'
}

// 내용이 빈 질문은 질문지에서 제외
const written = sections =>
  sections.map(section => ({ ...section, questions: section.questions.filter(q => q.text.trim()) }))

// 공통 + 개인 질문. 컬처핏은 선택한 질문만
export const buildSections = (state, applicant) =>
  written(
    state.sections.map(section =>
      section.key === 'personal'
        ? { ...section, questions: (state.personal[applicant.id] || []).map(q => ({ ...q })) }
        : section.key === 'culture'
          ? { ...section, questions: section.questions.filter(q => q.on) }
          : section,
    ),
  )

// 종료된 면접은 당시 질문지를 쓴다
export const sectionsOf = (state, applicant) => {
  const saved = state.records[applicant.id]?.sections
  return saved ? written(saved) : buildSections(state, applicant)
}
// 질문지를 저장해야 면접을 진행할 수 있다
export const canInterview = (state, applicant) =>
  (isClosed(state, applicant) || !!state.records[applicant.id] || !!state.questionnaireSaved[applicant.id]) &&
  sectionsOf(state, applicant).some(section => section.questions.length > 0)
export const firstQuestionId = sections => sections.flatMap(x => x.questions).find(q => !q.script)?.id
export const emptyRecord = cur => ({ ended: false, cur, seen: [], chat: [], comments: {}, evals: {} })

// 공통 질문을 고쳐도 지난 면접이 바뀌지 않도록 당시 질문지를 저장한다
export function freezeClosed(state) {
  state.applicants.forEach(applicant => {
    if (!applicant.status.면접 || !isClosed(state, applicant)) return
    const record = (state.records[applicant.id] ??= emptyRecord(null))
    record.ended = true
    record.sections ??= structuredClone(buildSections(state, applicant))
    record.cur ??= firstQuestionId(record.sections)
  })
  return state
}
