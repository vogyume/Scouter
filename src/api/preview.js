import { initialState } from './initialState.js'

// 시안 확인용 주소. 서버를 연결하면 이 파일은 지운다
//   /?view=loading  불러오는 중에서 멈춤
//   /?view=slow     화면에 들어갈 때마다 1.5초 동안 불러오는 중
//   /?view=empty    아직 아무것도 등록하지 않은 상태 (바꾼 내용은 저장하지 않음)
export const PREVIEW = new URLSearchParams(window.location.search).get('view')

export const emptyState = () => {
  const state = initialState()
  return {
    ...state,
    applicants: [],
    hopes: {},
    docEvals: {},
    docComments: {},
    sections: state.sections.map(section => ({ ...section, questions: [] })),
    personal: {},
    questionnaireSaved: {},
    records: {},
    templates: [],
    sent: [],
  }
}
