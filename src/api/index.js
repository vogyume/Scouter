import { session, sessionApi } from './session.js'
import { applicantsApi } from './applicants.js'
import { docEvalsApi } from './docEvals.js'
import { docMemosApi } from './memos.js'
import { interviewsApi } from './interviews.js'
import { commonQuestionsApi, questionnairesApi } from './questions.js'
import { schedulesApi } from './schedules.js'
import { mailsApi, templatesApi } from './mails.js'
import { designApi } from './design.js'

// 화면에서 데이터를 바꾸는 유일한 통로. 서버 연결 방법은 README 참고
export const createApi = update => ({
  session: sessionApi(update),
  applicants: applicantsApi(update),
  docEvals: docEvalsApi(update, session),
  docMemos: docMemosApi(update, session),
  interviews: interviewsApi(update, session),
  commonQuestions: commonQuestionsApi(update),
  questionnaires: questionnairesApi(update),
  schedules: schedulesApi(update),
  templates: templatesApi(update),
  mails: mailsApi(update),
  design: designApi(update),
})
