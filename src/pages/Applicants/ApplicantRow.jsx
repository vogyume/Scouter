import { useNavigate } from 'react-router-dom'
import { useStore } from '../../store/useStore.js'
import { TASK_READY } from '../../constants/recruiting.js'
import { actionVariant, rowAction, statusOf } from '../../lib/applicants.js'
import { shortAt } from '../../lib/date.js'
import { isClosed, isDecided } from '../../lib/interview.js'
import { Button, StatusDot } from '../../components/ui/index.js'

function ScheduleCell({ applicant, canSchedule }) {
  const navigate = useNavigate()
  if (!canSchedule) return <td className="t-when">{applicant.interviewAt ? shortAt(applicant.interviewAt) : '—'}</td>
  return (
    <td className="t-when btn-cell" onClick={e => e.stopPropagation()}>
      <Button size="sm" onClick={() => navigate(`/schedules/new?applicant=${applicant.id}&from=applicants`)}>
        일정 확정
      </Button>
    </td>
  )
}

export default function ApplicantRow({ applicant, stage, readOnly }) {
  const { state, session } = useStore()
  const navigate = useNavigate()
  const isInterview = stage === '면접'
  const hasAction = stage !== '인큐베이팅'
  const locked = readOnly || (stage === '과제' && !TASK_READY.includes(applicant.status.과제))
  const decided = isDecided(applicant.status[stage])
  const action = rowAction(state, applicant, stage, session.me)
  const open = () => {
    if (hasAction && !locked) navigate(action.to)
  }
  return (
    <tr className={`${hasAction && !locked ? 'click' : ''} ${decided ? 'decided' : ''}`} onClick={open}>
      <td className="l t-name">{applicant.name}</td>
      {isInterview ? <td>{applicant.studentId}</td> : <td className="t-part">{applicant.part}</td>}
      <td>{applicant.dept}</td>
      {isInterview ? (
        <ScheduleCell
          applicant={applicant}
          canSchedule={!applicant.interviewAt && !readOnly && !isClosed(state, applicant)}
        />
      ) : (
        <td>{applicant.semester}</td>
      )}
      <td className="t-status">
        <StatusDot status={statusOf(state, applicant, stage)} plain={decided} />
      </td>
      <td className="t-act" onClick={e => e.stopPropagation()}>
        {hasAction && (
          <Button size="sm" variant={actionVariant(action.label, decided)} disabled={locked} onClick={open}>
            {action.label}
          </Button>
        )}
      </td>
    </tr>
  )
}
