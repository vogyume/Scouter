// 면접 심사 상태와 질문지 잠금 규칙 (Figma 심사 상태 한판 정리 기준)
export const isDecided = s => s === '합격' || s === '불합격'

// 면접이 끝났는지: 이후 질문지는 보기 전용
export const isClosed = (state, a) => !!state.records[a.id]?.ended || isDecided(a.status.면접)

// 진행 전 → (면접 화면에 들어옴) 진행 중 → (면접 종료) 심사 대기 → (내 평가 제출 1건 이상) 심사 중 → 합격/불합격
export function ivStatus(state, a) {
  const s = a.status.면접
  if (isDecided(s)) return s
  if (!state.records[a.id]) return '진행 전'
  if (!state.records[a.id].ended) return '진행 중'
  return Object.values(state.records[a.id].evals || {}).some(e => e?.submitted) ? '심사 중' : '심사 대기'
}

// 추가만 하고 아직 내용을 쓰지 않은 질문은 면접 질문지에 나오지 않는다 (설계 화면에는 남아 있다)
const written = sections => sections.map(s => ({ ...s, questions: s.questions.filter(q => q.text.trim()) }))

// 한 지원자에게 쓰는 질문지 전체 (공통 + 개인). 컬처핏은 고른 질문만 담는다
export const buildSections = (state, a) => written(state.sections.map(s => s.key === 'personal'
  ? { ...s, questions: (state.personal[a.id] || []).map(q => ({ ...q })) }
  : s.key === 'culture' ? { ...s, questions: s.questions.filter(q => q.on) } : s))

// 끝난 면접은 그때 쓴 질문지로, 아니면 지금 질문지로 보여준다
export const sectionsOf = (state, a) => {
  const saved = state.records[a.id]?.sections
  return saved ? written(saved) : buildSections(state, a)
}
export const firstQuestionId = sections => sections.flatMap(x => x.questions).find(q => !q.script)?.id
export const emptyRecord = cur => ({ ended: false, cur, seen: [], chat: [], comments: {}, evals: {} })

// 끝난 면접에는 그때 쓴 질문지를 남겨, 공통 질문을 나중에 고쳐도 지난 기록이 바뀌지 않게 한다
export function freezeClosed(s) {
  s.applicants.forEach(a => {
    if (!a.status.면접 || !isClosed(s, a)) return
    const r = s.records[a.id] ??= { cur: null, seen: [], chat: [], comments: {}, evals: {} }
    r.ended = true
    r.sections ??= structuredClone(buildSections(s, a))
    r.cur ??= firstQuestionId(r.sections)
  })
  return s
}
