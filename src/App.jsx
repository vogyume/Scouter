import { Suspense, lazy } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import SNB from './components/SNB.jsx'

// 화면별로 나눠 받는다
const Design = lazy(() => import('./pages/Design/index.jsx'))
const Applicants = lazy(() => import('./pages/Applicants/index.jsx'))
const DocEval = lazy(() => import('./pages/DocEval/index.jsx'))
const Questionnaire = lazy(() => import('./pages/Questionnaire/index.jsx'))
const CommonQuestions = lazy(() => import('./pages/CommonQuestions/index.jsx'))
const Interview = lazy(() => import('./pages/Interview/index.jsx'))
const Schedules = lazy(() => import('./pages/Schedules.jsx'))
const ScheduleCreate = lazy(() => import('./pages/ScheduleCreate/index.jsx'))
const MailList = lazy(() => import('./pages/MailList.jsx'))
const TemplateList = lazy(() => import('./pages/TemplateList.jsx'))
const MailCompose = lazy(() => import('./pages/MailCompose/index.jsx'))
const Members = lazy(() => import('./pages/Members.jsx'))

export default function App() {
  const { pathname } = useLocation()
  return (
    <div className="app">
      <SNB />
      <main className="viewport">
        <ErrorBoundary resetKey={pathname}>
          <Suspense fallback={null}>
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
          </Suspense>
        </ErrorBoundary>
      </main>
    </div>
  )
}
