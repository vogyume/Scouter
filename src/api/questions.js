import { moveItem, newId, removeById, replaceById } from '../lib/list.js'

const newQuestion = (prefix, text) => ({ id: newId(prefix), text, max: 0, follow: [], tags: [] })

// 공통 질문 설계 · /interview-questions
// TODO: 서버 연결 시 [저장]에서 한 번에 전송 (지금은 수정 즉시 반영)
export const commonQuestionsApi = update => {
  const edit = (key, fn) => update(state => fn(state.sections.find(x => x.key === key).questions))
  const editCulture = (id, fn) => edit('culture', list => fn(list.find(q => q.id === id)))
  return {
    pickCulture: (id, on) =>
      editCulture(id, question => {
        question.on = on
      }),
    setCultureMax: (id, max) =>
      editCulture(id, question => {
        question.max = max
      }),
    addPart: () =>
      edit('part', list => {
        list.push(newQuestion('cq', ''))
      }),
    updatePart: question => edit('part', list => replaceById(list, question)),
    removePart: id => edit('part', list => removeById(list, id)),
    movePart: (from, to) => edit('part', list => moveItem(list, from, to)),
    // key: culture | part | personal | pass
    setScoring: (key, value) =>
      update(state => {
        state.scoring[key] = Number(value) || 0
      }),
  }
}

// 개인 질문 · /applicants/:id/questionnaire
export const questionnairesApi = update => {
  // 수정하면 저장 상태 해제
  const edit = (id, fn) =>
    update(state => {
      fn((state.personal[id] ??= []))
      state.questionnaireSaved[id] = false
    })
  return {
    add: (id, text) =>
      edit(id, list => {
        list.push(newQuestion('pq', text))
      }),
    update: (id, question) => edit(id, list => replaceById(list, question)),
    remove: (id, questionId) => edit(id, list => removeById(list, questionId)),
    move: (id, from, to) => edit(id, list => moveItem(list, from, to)),
    save: id =>
      update(state => {
        state.questionnaireSaved[id] = true
      }),
  }
}
