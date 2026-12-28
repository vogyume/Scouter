import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { ME, docQuestions, docAnswer, taskQuestions, taskAnswer } from '../data/mock.js'
import { BackLink, Button, UnderTabs } from '../components/ui.jsx'
import QuestionCard from '../components/QuestionCard.jsx'
import SortableList from '../components/SortableList.jsx'
import { shortAt } from '../lib/date.js'
import { buildSections, isClosed } from '../lib/interview.js'
import { InfoBar, QaComments, editMemo, removeMemo } from './DocEval.jsx'

export default function Questionnaire() {
  const { id } = useParams()
  const nav = useNavigate()
  const { state, update, toast } = useStore()
  const [tab, setTab] = useState('지원서')
  const [draft, setDraft] = useState('')
  const a = state.applicants.find(x => x.id === id)
  const peers = state.applicants.filter(x => x.status.면접 && x.part === a?.part)
  if (!a) return <div className="empty">지원자를 찾을 수 없어요</div>
  const locked = isClosed(state, a) // 면접이 끝나면 공통·개인 질문지 모두 보기 전용
  const sections = state.records[id]?.sections ?? buildSections(state, a)
  const list = state.personal[id] || []
  const budget = state.scoring.personal
  const used = list.reduce((s, q) => s + (Number(q.max) || 0), 0)
  const over = used > budget
  const done = peers.filter(p => state.questionnaireSaved[p.id]).length

  const setList = fn => update(s => { s.personal[id] ??= []; fn(s.personal[id]); s.questionnaireSaved[id] = false })
  const cKey = tab === '지원서' ? id : `${id}_과제`
  const addComment = (qid, text) => update(s => { s.docComments[cKey] ??= {}; (s.docComments[cKey][qid] ??= []).push({ id: 'c' + Date.now(), author: ME, time: '방금', text, replies: [] }) })
  const addReply = (qid, cid, text) => update(s => { s.docComments[cKey][qid].find(c => c.id === cid).replies.push({ id: 'r' + Date.now(), author: ME, time: '방금', text }) })
  const onEditMemo = (qid, cid, rid, text) => update(s => { editMemo(s.docComments[cKey][qid], cid, rid, text) })
  const onDeleteMemo = (qid, cid, rid) => update(s => { removeMemo(s.docComments[cKey][qid], cid, rid) })
  const add = () => { if (!draft.trim()) return; setList(l => l.push({ id: 'pq' + Date.now(), text: draft.trim(), max: 0, follow: [], tags: [], asker: null })); setDraft('') }

  return (
    <div className="page">
      <div className="page-header" style={{ paddingRight: 0 }}>
        <BackLink to="/applicants?tab=면접">지원자 목록</BackLink>
        <span className="spacer" />
        <InfoBar items={[['이름', a.name], ['학번', a.studentId], ['학과', a.dept], ['면접 일시', a.interviewAt ? shortAt(a.interviewAt) : '—']]} />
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
          {/* 서류·과제 평가와 같은 메모를 공유 */}
          <QaComments key={cKey} questions={tab === '지원서' ? docQuestions : taskQuestions} answers={tab === '지원서' ? docAnswer : taskAnswer}
            comments={state.docComments[cKey]} state={state} onAdd={addComment} onReply={addReply} onEdit={onEditMemo} onDelete={onDeleteMemo} />
        </section>
        {locked ? (
          <section className="panel side-panel" style={{ gap: 24 }}>
            <span className="b2 c-subtle">면접이 끝나 질문지는 볼 수만 있어요.</span>
            {sections.filter(s => s.questions.length && !s.questions[0].script).map(s => (
              <div key={s.key} className="col gap-12"><span className="b2 sb c-muted">{s.name}</span>
                {s.questions.map(q => <QuestionCard key={q.id} q={q} members={state.members} readOnly />)}</div>
            ))}
            <div className="sticky-bottom"><Button block onClick={() => nav(`/applicants/${id}/interview`)}>면접 평가로 이동</Button></div>
          </section>
        ) : (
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
            <Button block variant="subprimary" disabled={over || list.length === 0} onClick={() => { update(s => { s.questionnaireSaved[id] = true }); toast('질문지를 저장했어요'); nav(`/applicants/${id}/interview`) }}>저장하고 면접 진행</Button>
          </div>
        </section>
        )}
      </div>
    </div>
  )
}
