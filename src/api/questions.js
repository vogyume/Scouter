import { moveItem, newId, removeById, replaceById } from '../lib/list.js'

const newQuestion = (prefix, text) => ({ id: newId(prefix), text, max: 0, follow: [], tags: [] })

// 공통 질문 설계 · /interview-questions
// 지금은 고치는 즉시 저장하고 [저장] 버튼은 알림만 띄운다. 서버에 붙일 때는 [저장]에서 한 번에 보내면 된다
export const commonQuestionsApi = update => {
  const edit = (key, fn) => update(s => fn(s.sections.find(x => x.key === key).questions))
  const editCulture = (id, fn) => edit('culture', list => fn(list.find(q => q.id === id)))
  return {
    pickCulture: (id, on) => editCulture(id, q => { q.on = on }),
    setCultureMax: (id, max) => editCulture(id, q => { q.max = max }),
    addPart: () => edit('part', list => { list.push(newQuestion('cq', '')) }),
    updatePart: question => edit('part', list => replaceById(list, question)),
    removePart: id => edit('part', list => removeById(list, id)),
    movePart: (from, to) => edit('part', list => moveItem(list, from, to)),
    // 영역별 배점(culture · part · personal)과 합격 기준(pass)
    setScoring: (key, value) => update(s => { s.scoring[key] = Number(value) || 0 }),
  }
}

// 지원자 개인 질문 (질문지 설계) · /applicants/:id/questionnaire
export const questionnairesApi = update => {
  // 고치면 '저장됨' 표시가 풀린다
  const edit = (id, fn) => update(s => { fn(s.personal[id] ??= []); s.questionnaireSaved[id] = false })
  return {
    add: (id, text) => edit(id, list => { list.push(newQuestion('pq', text)) }),
    update: (id, question) => edit(id, list => replaceById(list, question)),
    remove: (id, questionId) => edit(id, list => removeById(list, questionId)),
    move: (id, from, to) => edit(id, list => moveItem(list, from, to)),
    save: id => update(s => { s.questionnaireSaved[id] = true }),
  }
}
