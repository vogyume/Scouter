import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../store.jsx'
import PageTitle from '../components/PageTitle.jsx'
import { getAnswers, getQuestions } from '../api/forms.js'
import { BackLink, Button, UnderTabs } from '../components/ui.jsx'
import QuestionCard from '../components/QuestionCard.jsx'
import SortableList from '../components/SortableList.jsx'
import { shortAt } from '../lib/date.js'
import { evalKey, sumMax } from '../lib/evaluation.js'
import { isClosed, sectionsOf } from '../lib/interview.js'
import InfoBar from '../components/InfoBar.jsx'
import PeerList from '../components/PeerList.jsx'
import QaComments from '../components/QaComments.jsx'

export default function Questionnaire() {
  const { id } = useParams()
  const nav = useNavigate()
  const { state, api, toast } = useStore()
  const [tab, setTab] = useState('지원서')
  const [draft, setDraft] = useState('')
  const a = state.applicants.find(x => x.id === id)
  const peers = state.applicants.filter(x => x.status.면접 && x.part === a?.part)
  if (!a) return <div className="empty">지원자를 찾을 수 없어요</div>
  const locked = isClosed(state, a) // 면접이 끝나면 공통·개인 질문지 모두 보기 전용
  const sections = sectionsOf(state, a)
  const list = state.personal[id] || []
  const budget = state.scoring.personal
  const used = sumMax(list)
  const over = used > budget

  const memoStage = tab === '지원서' ? '서류' : '과제'
  const memoKey = evalKey(id, memoStage)
  const memoRef = questionId => ({ id, stage: memoStage, questionId })
  const add = () => { if (!draft.trim()) return; api.questionnaires.add(id, draft.trim()); setDraft('') }

  return (
    <div className="page">
      <div className="page-header flush">
        <PageTitle hidden title="질문지 설계" />
        <BackLink to="/applicants?tab=면접">지원자 목록</BackLink>
        <span className="spacer" />
        <InfoBar items={[['이름', a.name], ['학번', a.studentId], ['학과', a.dept], ['면접 일시', a.interviewAt ? shortAt(a.interviewAt) : '—']]} />
      </div>
      <div className="body-row stretch eval-row">
        <PeerList people={peers} selectedId={id} isDone={p => state.questionnaireSaved[p.id]} onPick={pid => nav(`/applicants/${pid}/questionnaire`)} />
        <section className="panel fill col gap-32 main-panel">
          <UnderTabs tabs={['지원서', '과제']} value={tab} onChange={setTab} />
          {/* 서류·과제 평가와 같은 메모를 공유 */}
          <QaComments key={memoKey} questions={getQuestions(state, memoStage)} answers={getAnswers(id, memoStage)} comments={state.docComments[memoKey]}
            onAdd={(qid, ...args) => api.docMemos.add(memoRef(qid), ...args)} onReply={(qid, ...args) => api.docMemos.reply(memoRef(qid), ...args)}
            onEdit={(qid, ...args) => api.docMemos.edit(memoRef(qid), ...args)} onDelete={(qid, ...args) => api.docMemos.remove(memoRef(qid), ...args)} />
        </section>
        {locked ? (
          <section className="panel side-panel gap-24">
            <span className="b2 c-subtle">면접이 끝나 질문지는 볼 수만 있어요.</span>
            {sections.filter(s => s.questions.length && !s.questions[0].script).map(s => (
              <div key={s.key} className="col gap-12"><h2 className="b2 sb c-muted">{s.name}</h2>
                {s.questions.map(q => <QuestionCard key={q.id} q={q} readOnly />)}</div>
            ))}
            <div className="sticky-bottom"><Button block onClick={() => nav(`/applicants/${id}/interview`)}>면접 평가로 이동</Button></div>
          </section>
        ) : (
        <section className="panel side-panel gap-12">
          <div className="col gap-12">
            <SortableList items={list}
              onMove={(from, to) => api.questionnaires.move(id, from, to)}
              render={(q, _, d) => (
                <QuestionCard q={q} over={over} handle={d.handle} dragging={d.dragging}
                  onChange={n => api.questionnaires.update(id, n)} onRemove={() => api.questionnaires.remove(id, q.id)} />
              )} />
            <input className="input" aria-label="개인 질문 추가" value={draft} placeholder="질문을 입력하고 Enter로 추가" onChange={e => setDraft(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) add() }} />
          </div>
          <div className="sticky-bottom col gap-12">
            <div className="row b2"><span className="fill m">개인 질문 배점</span><b className={over ? 'c-red' : 'c-violet'}>{used} / {budget}점</b></div>
            {over && <span className="cap c-red">배점이 {used - budget}점 넘었어요. 질문 배점을 줄여주세요.</span>}
            <Button block variant="primary" disabled={over || list.length === 0} onClick={() => { api.questionnaires.save(id); toast('질문지를 저장했어요') }}>
              {state.questionnaireSaved[id] ? '저장됨 · 질문지 저장' : '질문지 저장'}
            </Button>
            <Button block variant="subprimary" disabled={over || list.length === 0} onClick={() => { api.questionnaires.save(id); toast('질문지를 저장했어요'); nav(`/applicants/${id}/interview`) }}>저장하고 면접 진행</Button>
          </div>
        </section>
        )}
      </div>
    </div>
  )
}
