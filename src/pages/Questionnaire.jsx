import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { MessageSquare } from 'lucide-react'
import { useStore } from '../store.jsx'
import { docQuestions, docAnswer, taskQuestions, taskAnswer } from '../data/mock.js'
import { BackLink, Button, UnderTabs } from '../components/ui.jsx'
import QuestionCard from '../components/QuestionCard.jsx'
import SortableList from '../components/SortableList.jsx'
import { InfoBar, AnswerText } from './DocEval.jsx'

export function AnswerList({ questions, answers, comments = {} }) {
  return (
    <div className="col gap-48">
      {questions.map((q, i) => (
        <div key={q.id} className="qa">
          <span className="qa-num">{i + 1}</span>
          <div className="col gap-16 fill">
            <div className="row gap-8"><span className="h7 bd fill">{q.title}</span>
              {(comments[q.id] || []).length > 0 && <span className="row gap-4 cap c-subtle"><MessageSquare size={14} />{comments[q.id].length}</span>}</div>
            <AnswerText text={answers[q.id]} />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function Questionnaire() {
  const { id } = useParams()
  const nav = useNavigate()
  const { state, update, toast } = useStore()
  const [tab, setTab] = useState('지원서')
  const [draft, setDraft] = useState('')
  const a = state.applicants.find(x => x.id === id)
  const peers = state.applicants.filter(x => x.status.면접 && x.part === a?.part)
  if (!a) return <div className="empty">지원자를 찾을 수 없어요</div>
  const list = state.personal[id] || []
  const budget = state.scoring.personal
  const used = list.reduce((s, q) => s + (Number(q.max) || 0), 0)
  const over = used > budget
  const done = peers.filter(p => state.questionnaireSaved[p.id]).length

  const setList = fn => update(s => { s.personal[id] ??= []; fn(s.personal[id]); s.questionnaireSaved[id] = false })
  const add = () => { if (!draft.trim()) return; setList(l => l.push({ id: 'pq' + Date.now(), text: draft.trim(), max: 0, follow: [], tags: [], asker: null })); setDraft('') }

  return (
    <div className="page">
      <div className="page-header" style={{ paddingRight: 0 }}>
        <BackLink to="/applicants?tab=면접">지원자 목록</BackLink>
        <span className="spacer" />
        <InfoBar items={[['이름', a.name], ['지원 파트', a.part], ['학번', a.studentId], ['학과', a.dept], ['면접 일시', a.interviewAt]]} />
      </div>
      <div className="body-row stretch eval-row">
        <section className="panel list-panel">
          <div className="list-title"><span className="b1 bd">지원자</span><span className="cap m c-subtle">{done}/{peers.length}명 완료</span></div>
          <div className="list-divider" />
          <div className="list-items">
            {peers.map(p => <button key={p.id} className={`list-item ${p.id === id ? 'sel' : ''}`} onClick={() => nav(`/applicants/${p.id}/questionnaire`)}>{p.name}{state.questionnaireSaved[p.id] && <small>완료</small>}</button>)}
          </div>
        </section>
        <section className="panel fill col gap-32 main-panel">
          <UnderTabs tabs={['지원서', '과제']} value={tab} onChange={setTab} />
          {tab === '지원서'
            ? <AnswerList questions={docQuestions} answers={docAnswer} comments={state.docComments[id]} />
            : <AnswerList questions={taskQuestions} answers={taskAnswer} />}
        </section>
        <section className="panel side-panel" style={{ gap: 12 }}>
          <div className="col gap-12">
            <SortableList items={list}
              onMove={(a, b) => setList(l => { const [x] = l.splice(a, 1); l.splice(b, 0, x) })}
              render={(q, i, d) => (
                <QuestionCard q={q} members={state.members} over={over} handle={d.handle} dragging={d.dragging}
                  onChange={n => setList(l => { l[i] = n })} onRemove={() => setList(l => { l.splice(i, 1) })} />
              )} />
            <input className="input" value={draft} placeholder="질문을 입력하고 Enter로 추가" onChange={e => setDraft(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) add() }} />
          </div>
          <div className="sticky-bottom col gap-12">
            <div className="row b2"><span className="fill m">개인 질문 배점</span><b className={over ? 'c-red' : 'c-violet'}>{used} / {budget}점</b></div>
            {over && <span className="cap c-red">배점이 {used - budget}점 넘었어요. 질문 배점을 줄여주세요.</span>}
            <Button block variant="primary" disabled={over || list.length === 0} onClick={() => { update(s => { s.questionnaireSaved[id] = true }); toast('질문지를 저장했어요') }}>
              {state.questionnaireSaved[id] ? '저장됨 · 질문지 저장' : '질문지 저장'}
            </Button>
          </div>
        </section>
      </div>
    </div>
  )
}
