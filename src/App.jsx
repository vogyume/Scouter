import { Navigate, Route, Routes } from 'react-router-dom'
import SNB from './components/SNB.jsx'
import Design from './pages/Design/index.jsx'
import Applicants from './pages/Applicants/index.jsx'
import DocEval from './pages/DocEval/index.jsx'
import Questionnaire from './pages/Questionnaire/index.jsx'
import CommonQuestions from './pages/CommonQuestions/index.jsx'
import Interview from './pages/Interview/index.jsx'
import Schedules from './pages/Schedules.jsx'
import ScheduleCreate from './pages/ScheduleCreate.jsx'
import MailList from './pages/MailList.jsx'
import TemplateList from './pages/TemplateList.jsx'
import MailCompose from './pages/MailCompose/index.jsx'
import Members from './pages/Members.jsx'

export default function App() {
  return (
    <div className="app">
      <SNB />
      <main className="viewport">
        <Routes>
          <Route path="/" element={<Navigate to="/applicants" replace />} />
          <Route path="/design" element={<Design />} />
          <Route path="/applicants" element={<Applicants />} />
          <Route path="/applicants/:id/eval/:stage" element={<DocEval />} />
          <Route path="/applicants/:id/questionnaire" element={<Questionnaire />} />
          <Route path="/applicants/:id/interview" element={<Interview />} />
          <Route path="/interview/common" element={<CommonQuestions />} />
          <Route path="/schedules" element={<Schedules />} />
          <Route path="/schedules/new" element={<ScheduleCreate />} />
          <Route path="/mail/sent" element={<MailList />} />
          <Route path="/mail/compose" element={<MailCompose mode="send" />} />
          <Route path="/mail/templates" element={<TemplateList />} />
          <Route path="/mail/templates/new" element={<MailCompose mode="template" />} />
          <Route path="/members" element={<Members />} />
          <Route path="*" element={<Navigate to="/applicants" replace />} />
        </Routes>
      </main>
    </div>
  )
}
