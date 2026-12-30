import { useState } from 'react'
import { useLoading } from '../../store/useLoading.js'
import { useStore } from '../../store/useStore.js'
import PageTitle from '../../components/PageTitle.jsx'
import InfoBar from '../../components/InfoBar.jsx'
import { BackLink } from '../../components/ui/index.js'
import { MIN_CULTURE } from '../../constants/recruiting.js'
import { sumMax } from '../../lib/evaluation.js'
import { isClosed } from '../../lib/interview.js'
import CommonQuestionsSkeleton from './CommonQuestionsSkeleton.jsx'
import CultureQuestions from './CultureQuestions.jsx'
import PartQuestions from './PartQuestions.jsx'
import ScoringPanel from './ScoringPanel.jsx'

// HR이 등록한 항목 (보기 전용)
const HR_SECTIONS = ['pre', 'intro', 'outro', 'end']
const SCRIPT_SECTIONS = ['pre', 'end']

const countLabel = section => {
  if (section.key === 'personal') return '—'
  if (section.key === 'part') return '파트별'
  if (SCRIPT_SECTIONS.includes(section.key)) return ''
  return `${section.questions.filter(q => section.key !== 'culture' || q.on).length}개`
}

export default function CommonQuestions() {
  const { state, session } = useStore()
  const loading = useLoading()
  const [selectedKey, setSelectedKey] = useState('part')
  if (loading) return <CommonQuestionsSkeleton />

  const { sections, scoring } = state
  const section = sections.find(s => s.key === selectedKey)
  const isHr = HR_SECTIONS.includes(selectedKey)
  const isScript = SCRIPT_SECTIONS.includes(selectedKey)
  const isCulture = selectedKey === 'culture'
  const notRegistered = (isHr || isCulture) && section.questions.length === 0

  const cultureQuestions = sections.find(s => s.key === 'culture').questions
  const cultureCount = cultureQuestions.filter(q => q.on).length
  const cultureShort = cultureQuestions.length > 0 && cultureCount < MIN_CULTURE
  const used = sumMax(section.questions.filter(q => !isCulture || q.on))
  const budget = isCulture || selectedKey === 'part' ? scoring[selectedKey] : null

  // 모든 면접이 끝나면 보기 전용
  const interviewees = state.applicants.filter(a => a.status.면접)
  const closedCount = interviewees.filter(a => isClosed(state, a)).length
  const locked = interviewees.length > 0 && closedCount === interviewees.length

  return (
    <div className="page">
      <div className="page-header flush">
        <PageTitle hidden title="공통 질문 설계" />
        <BackLink to="/applicants?tab=면접">지원자 목록</BackLink>
        <span className="spacer" />
        <InfoBar items={[['기수', session.semester]]} />
      </div>
      <div className="body-row stretch eval-row">
        <section className="panel list-panel w200">
          <div className="list-title">
            <h2 className="b1 bd">면접 순서</h2>
          </div>
          <div className="list-divider" />
          <div className="list-items">
            {sections.map(s => (
              <button
                key={s.key}
                className={`list-item ${s.key === selectedKey ? 'sel' : ''}`}
                aria-current={s.key === selectedKey || undefined}
                onClick={() => setSelectedKey(s.key)}
              >
                {s.name}
                <small>{countLabel(s)}</small>
              </button>
            ))}
          </div>
        </section>
        <section className="panel fill col gap-16 main-panel">
          <div className="panel-title">
            <div className="row gap-8">
              <h2 className="h7 fill">{selectedKey === 'part' ? '공통 질문 설계' : section.name}</h2>
              {budget != null && (
                <span className={`b2 m ${used > budget || (isCulture && cultureShort) ? 'c-red' : 'c-violet'}`}>
                  {isCulture && `선택 ${cultureCount} / ${section.questions.length}개 · `}배점 {used} / {budget}점
                </span>
              )}
            </div>
            {notRegistered && (
              <span className="c-subtle">
                HR이 어드민에서 {isScript ? '멘트를' : '질문을'} 등록하면 이곳에 표시됩니다.
              </span>
            )}
            {isHr && !notRegistered && <span className="c-subtle">HR이 어드민에서 등록한 내용입니다.</span>}
            {isCulture && !notRegistered && (
              <span className="c-subtle">
                {section.questions.length}개의 후보 중 {MIN_CULTURE}개 이상을 선택해 주세요.
              </span>
            )}
            {closedCount > 0 && !isHr && (
              <span className="c-subtle">
                {locked
                  ? '모든 면접이 끝나 질문지는 볼 수만 있어요.'
                  : `이미 끝난 면접 ${closedCount}건에는 바꾼 내용이 적용되지 않아요.`}
              </span>
            )}
          </div>
          {selectedKey === 'personal' && (
            <div className="empty">지원자 개인 질문은 지원자별 [질문지 설계]에서 만들어요.</div>
          )}
          {notRegistered && (
            <div className="empty">
              등록된 {section.name}
              {isScript ? '가' : '이'} 없어요
            </div>
          )}
          {isHr && !notRegistered && (
            <div className="col gap-12">
              {section.questions.map(question => (
                <div key={question.id} className={`card hr-card ${question.script ? 'script' : ''}`}>
                  {question.script ? question.body : question.text}
                </div>
              ))}
            </div>
          )}
          {isCulture && !notRegistered && <CultureQuestions questions={section.questions} locked={locked} />}
          {selectedKey === 'part' && <PartQuestions questions={section.questions} locked={locked} />}
        </section>
        <ScoringPanel scoring={scoring} locked={locked} cultureShort={cultureShort} />
      </div>
    </div>
  )
}
