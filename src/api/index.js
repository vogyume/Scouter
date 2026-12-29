import { session, sessionApi } from './session.js'
import { applicantsApi } from './applicants.js'
import { docEvalsApi } from './docEvals.js'
import { docMemosApi } from './memos.js'
import { interviewsApi } from './interviews.js'
import { commonQuestionsApi, questionnairesApi } from './questions.js'
import { schedulesApi } from './schedules.js'
import { mailsApi, templatesApi } from './mails.js'
import { designApi } from './design.js'

// 화면이 데이터를 바꾸는 유일한 통로. 화면에서는 const { api } = useStore() 로 쓴다.
// 지금은 update(상태를 고치는 함수)로 브라우저에만 저장한다. 서버가 생기면 각 함수 안에서 요청을 보내고
// 성공했을 때 같은 update를 부른다. 연결 방법과 필요한 API 목록은 README 참고.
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
