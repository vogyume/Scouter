import * as M from '../data/mock.js'
import { freezeClosed } from '../lib/interview.js'

// 앱이 처음 읽는 데이터 전체
// API 연결: 여기서 한 번에 만드는 값을 서버 조회 결과로 하나씩 바꾼다
export function initialState() {
  return freezeClosed(structuredClone({
    ver: 4,
    role: 'Admin', // 시안 확인용 권한 (Admin · HM)
    hopes: M.hopes,
    applicants: M.applicants,
    docEvals: M.docEvals,
    docComments: M.docComments,
    docMax: Object.fromEntries(M.docQuestions.map(q => [q.id, q.max])),
    design: M.initialDesign,
    savedDesign: M.initialDesign,
    sections: M.interviewSections,
    scoring: M.initialScoring,
    personal: M.personalQuestions,
    questionnaireSaved: { a2: true, a3: true },
    records: M.interviewRecords,
    templates: M.mailTemplates,
    sent: M.sentMails,
    members: M.members,
  }))
}
