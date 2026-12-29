import * as mock from '../data/mock.js'
import { freezeClosed } from '../lib/interview.js'

// 앱 초기 데이터. 서버 연결 시 조회 결과로 교체
export function initialState() {
  return freezeClosed(
    structuredClone({
      ver: 4,
      role: 'Admin', // Admin | HM
      hopes: mock.hopes,
      applicants: mock.applicants,
      docEvals: mock.docEvals,
      docComments: mock.docComments,
      docMax: Object.fromEntries(mock.docQuestions.map(q => [q.id, q.max])),
      design: mock.initialDesign,
      savedDesign: mock.initialDesign,
      sections: mock.interviewSections,
      scoring: mock.initialScoring,
      personal: mock.personalQuestions,
      questionnaireSaved: { a2: true, a3: true },
      records: mock.interviewRecords,
      templates: mock.mailTemplates,
      sent: mock.sentMails,
      members: mock.members,
    }),
  )
}
