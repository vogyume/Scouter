import { useNavigate } from 'react-router-dom'
import { useStore } from '../../store/useStore.js'
import { sectionsOf } from '../../lib/interview.js'
import { Button } from '../../components/ui/index.js'
import QuestionCard from '../../components/QuestionCard.jsx'

// 면접이 끝난 지원자의 질문지 (보기 전용)
export default function ClosedPanel({ applicant }) {
  const { state } = useStore()
  const navigate = useNavigate()
  const sections = sectionsOf(state, applicant).filter(s => s.questions.length && !s.questions[0].script)
  return (
    <section className="panel side-panel gap-24">
      <span className="b2 c-subtle">면접이 끝나 질문지는 볼 수만 있어요.</span>
      {sections.map(section => (
        <div key={section.key} className="col gap-12">
          <h2 className="b2 sb c-muted">{section.name}</h2>
          {section.questions.map(question => (
            <QuestionCard key={question.id} question={question} readOnly />
          ))}
        </div>
      ))}
      <div className="sticky-bottom">
        <Button block onClick={() => navigate(`/applicants/${applicant.id}/interview`)}>
          면접 평가로 이동
        </Button>
      </div>
    </section>
  )
}
