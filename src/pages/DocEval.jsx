import { useLayoutEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { MessageSquare, ChevronDown, ChevronUp } from 'lucide-react'
import { useStore, memberName } from '../store.jsx'
import { ME, docQuestions, docAnswer, taskQuestions, taskAnswer } from '../data/mock.js'
import { Badge, BackLink, Button, ScoreInput, Select, UnderTabs, resultColor } from '../components/ui.jsx'

export function InfoBar({ items }) {
  return (
    <div className="info-bar">
      {items.map(([k, v], i) => (
        <span key={k} className="row gap-12">{i > 0 && <i />}<span><span className="k">{k}</span><span className="v" style={k === '심사 상태' ? { color: 'var(--violet-600)' } : undefined}>{v}</span></span></span>
      ))}
    </div>
  )
}

export function Comments({ list = [], onAdd, onReply, state, placeholder = '댓글을 남겨주세요', inputFirst }) {
  const [text, setText] = useState('')
  const [replyTo, setReplyTo] = useState(null)
  const [replyText, setReplyText] = useState('')
  const input = (
    <input className="input" placeholder={placeholder} value={text} onChange={e => setText(e.target.value)}
      onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing && text.trim()) { onAdd(text.trim()); setText('') } }} />
  )
  return (
    <div className="col gap-12">
      {inputFirst && input}
      {list.map(c => (
        <div key={c.id} className="comment">
          <div><span className="who">{memberName(state, c.author)}</span><span className="when">{c.time}</span></div>
          <div className="text">{c.text}</div>
          {onReply && <button className="reply-btn" onClick={() => setReplyTo(replyTo === c.id ? null : c.id)}>답글</button>}
          {c.replies?.map((r, i) => (
            <div key={i} className="comment reply" style={{ marginTop: 6 }}>
              <div><span className="who">{memberName(state, r.author)}</span><span className="when">{r.time}</span></div>
              <div className="text">{r.text}</div>
            </div>
          ))}
          {replyTo === c.id && (
            <input className="input" autoFocus placeholder="답글을 입력하고 Enter로 추가" value={replyText} onChange={e => setReplyText(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && replyText.trim()) { onReply(c.id, replyText.trim()); setReplyText(''); setReplyTo(null) } }} />
          )}
        </div>
      ))}
      {!inputFirst && input}
    </div>
  )
}

// 답변: 문단마다 8 간격
export function AnswerText({ text }) {
  return <div className="answer">{String(text ?? '').split(/\r?\n/).filter(Boolean).map((t, i) => <p key={i}>{t}</p>)}</div>
}

// 문항 목록 + 선택한 문항 옆 댓글 칸 (서류·과제 평가, 질문지 설계 공용)
export function QaComments({ questions, answers, comments = {}, onAdd, onReply, state }) {
  const [selQ, setSelQ] = useState(questions[0]?.id)
  // 댓글 칸을 선택한 문항 제목과 같은 높이에 연다
  const qColRef = useRef(null)
  const [cmTop, setCmTop] = useState(0)
  useLayoutEffect(() => {
    const col = qColRef.current
    if (!col) return
    const measure = () => {
      const b = col.querySelector(`[data-q="${selQ}"]`)
      setCmTop(b ? Math.max(0, b.offsetTop - col.offsetTop + 10) : 0) // qa-block 안쪽 여백 10
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(col)
    return () => ro.disconnect()
  }, [selQ])
  const qIndex = questions.findIndex(q => q.id === selQ)
  const box = qid => <Comments inputFirst state={state} list={comments[qid]} placeholder="댓글을 입력하고 Enter로 추가" onAdd={t => onAdd(qid, t)} onReply={(cid, t) => onReply(qid, cid, t)} />
  return (
    <div className="qa-cm">
      <div className="col gap-48 fill" ref={qColRef}>
        {questions.map((q, i) => {
          const n = (comments[q.id] || []).length
          return (
            <div key={q.id} data-q={q.id} className={`qa-block ${selQ === q.id ? 'sel' : ''}`} onClick={() => setSelQ(q.id)}>
              <div className="qa">
                <span className="qa-num">{i + 1}</span>
                <div className="col gap-16 fill">
                  <div className="row gap-8"><span className="h7 bd fill">{q.title}</span>
                    {n > 0 && <span className="row gap-4 cap c-violet" title="댓글"><MessageSquare size={14} />{n}</span>}</div>
                  <AnswerText text={answers[q.id]} />
                </div>
              </div>
              {selQ === q.id && <div className="q-comments-inline" onClick={e => e.stopPropagation()}>{box(q.id)}</div>}
            </div>
          )
        })}
      </div>
      <div className="col gap-12 q-comments" style={{ '--cm-top': `${cmTop}px` }}>
        <div className="row gap-12 b2 m c-muted">{qIndex + 1}번 문항<span className="fill" style={{ height: 1, background: 'var(--grey-200)' }} /></div>
        {box(selQ)}
      </div>
    </div>
  )
}

const OTHERS = ['m2', 'm3', 'm4']
const shortResult = r => (r || '').replace(/^(서류|과제)\s*/, '') // '서류 합격' → '합격' (면접 평가와 같은 표기)

export default function DocEval() {
  const { id, stage } = useParams()
  const nav = useNavigate()
  const { state, update, toast } = useStore()
  const isTask = stage === '과제'
  const questions = isTask ? taskQuestions : docQuestions.map(q => ({ ...q, max: state.docMax?.[q.id] ?? q.max }))
  const answers = isTask ? taskAnswer : docAnswer
  const MAX = questions.reduce((s, q) => s + q.max, 0)
  const key = isTask ? `${id}_과제` : id
  const a = state.applicants.find(x => x.id === id)
  const peers = state.applicants.filter(x => x.status[stage] && x.part === a?.part)
  const [tab, setTab] = useState('내 평가')
  const [openAcc, setOpenAcc] = useState({})
  if (!a) return <div className="empty">지원자를 찾을 수 없어요</div>

  const evals = state.docEvals[key] || {}
  const mine = evals[ME] || { scores: {}, notes: {}, summary: '', result: '', submitted: false }
  const comments = state.docComments[key] || {}
  const done = peers.filter(p => (state.docEvals[isTask ? `${p.id}_과제` : p.id] || {})[ME]?.submitted).length
  const total = questions.reduce((s, q) => s + (Number(mine.scores[q.id]) || 0), 0)
  const scored = questions.filter(q => q.max > 0)
  const valid = scored.every(q => mine.scores[q.id] !== '' && mine.scores[q.id] != null && mine.scores[q.id] <= q.max) && mine.result

  const setMine = fn => update(s => { s.docEvals[key] ??= {}; s.docEvals[key][ME] ??= { scores: {}, notes: {}, summary: '', result: '', submitted: false }; fn(s.docEvals[key][ME]) })
  const addComment = (qid, text) => update(s => { s.docComments[key] ??= {}; s.docComments[key][qid] ??= []; s.docComments[key][qid].push({ id: 'c' + Date.now(), author: ME, time: '방금', text, replies: [] }) })
  const addReply = (qid, cid, text) => update(s => { s.docComments[key][qid].find(c => c.id === cid).replies.push({ author: ME, time: '방금', text }) })
  // 면접 평가와 같은 양식: 내 평가를 제출해야 '다른 평가자 평가'·'결과 결정' 탭이 열림
  const view = mine.submitted ? tab : '내 평가'
  const sumOf = e => questions.reduce((t, q) => t + (Number(e.scores?.[q.id]) || 0), 0)
  const team = [mine, ...OTHERS.map(m => evals[m])].filter(e => e?.submitted)
  const avg = team.length ? Math.round(team.reduce((s, e) => s + sumOf(e), 0) / team.length) : 0
  const st = a.status[stage]
  const decided = st === '합격' || st === '불합격'
  const next = stage === '서류' ? '과제' : '면접'

  const decide = pass => update(s => {
    const ap = s.applicants.find(x => x.id === id)
    ap.status[stage] = pass ? '합격' : '불합격'
    if (pass) { ap.stage = next; ap.status[next] = next === '면접' ? '일정 미배정' : '공지 전' }
  })
  const undecide = () => update(s => { const ap = s.applicants.find(x => x.id === id); ap.status[stage] = '평가 중'; ap.stage = stage; delete ap.status[next] })

  return (
    <div className="page">
      <div className="page-header" style={{ paddingRight: 0 }}>
        <BackLink to={`/applicants?tab=${stage}`}>지원자 목록</BackLink>
        <span className="spacer" />
        <InfoBar items={[['이름', a.name], ['학번', a.studentId], ['학과', a.dept], ['현재 학기', a.semester], ['출생년도', a.birth], ['지원일', a.appliedAt]]} />
      </div>
      <div className="body-row stretch eval-row">
        <section className="panel list-panel">
          <div className="list-title"><span className="b1 bd">지원자</span><span className="cap m c-subtle">{done}/{peers.length}명 완료</span></div>
          <div className="list-divider" />
          <div className="list-items">
            {peers.map(p => {
              const d = (state.docEvals[isTask ? `${p.id}_과제` : p.id] || {})[ME]?.submitted
              return <button key={p.id} className={`list-item ${p.id === id ? 'sel' : ''}`} onClick={() => nav(`/applicants/${p.id}/eval/${stage}`)}>{p.name}{d && <small>완료</small>}</button>
            })}
          </div>
        </section>

        <section className="panel fill answer-panel">
          <QaComments key={key} questions={questions} answers={answers} comments={comments} state={state} onAdd={addComment} onReply={addReply} />
        </section>

        <section className="panel side-panel" style={{ gap: 28 }}>
          <UnderTabs tabs={['내 평가', '다른 평가자 평가', '결과 결정']} value={view} onChange={setTab}
            locked={mine.submitted ? [] : ['다른 평가자 평가', '결과 결정']} lockedHint="내 평가를 제출하면 열려요" />
          {view === '내 평가' ? (
            <>
              {scored.map(q => (
                <div key={q.id} className="col gap-16">
                  <div className="row gap-12" style={{ alignItems: 'flex-start', padding: '0 4px' }}>
                    <span className="b1l sb fill">{q.title}</span>
                    <span className="row gap-8 b2 nowrap"><ScoreInput value={mine.scores[q.id]} max={q.max} disabled={mine.submitted} onChange={v => setMine(m => { m.scores[q.id] = v })} />/ {q.max}</span>
                  </div>
                  <div className="card" style={{ overflow: 'hidden' }}>
                    <textarea className="textarea eval-note" placeholder="평가 내용을 입력해 주세요" disabled={mine.submitted}
                      value={mine.notes[q.id] || ''} onChange={e => setMine(m => { m.notes[q.id] = e.target.value })} />
                  </div>
                </div>
              ))}
              <div className="col gap-16">
                <div className="row gap-8" style={{ padding: '0 4px' }}><span className="h7 fill">총평</span><Badge>{total}점</Badge>
                  <Select size="sm" width={120} value={mine.result} placeholder="결과 선택" options={[`${stage} 합격`, `${stage} 불합격`]} onChange={v => !mine.submitted && setMine(m => { m.result = v })} /></div>
                <textarea className="textarea eval-note bordered" placeholder="총평을 작성해주세요" disabled={mine.submitted} value={mine.summary} onChange={e => setMine(m => { m.summary = e.target.value })} />
              </div>
              <div>
                {mine.submitted
                  ? <Button block onClick={() => setMine(m => { m.submitted = false })}>내 평가 수정하기</Button>
                  : <Button block variant="primary" disabled={!valid} onClick={() => { setMine(m => { m.submitted = true }); update(s => { const ap = s.applicants.find(x => x.id === id); if (ap.status[stage] === '평가 대기') ap.status[stage] = '평가 중' }); toast('내 평가를 제출했어요') }}>내 평가 제출하기</Button>}
              </div>
            </>
          ) : view === '다른 평가자 평가' ? (
            <div className="card">
              {OTHERS.map(m => {
                const e = evals[m]?.submitted ? evals[m] : null
                return (
                  <div key={m} className="accordion-item">
                    <button className="acc-head" onClick={() => e && setOpenAcc(o => ({ ...o, [m]: !o[m] }))}>
                      <span className="r fill" style={{ textAlign: 'left' }}>{memberName(state, m)}</span>
                      {e ? <><Badge color={resultColor(e.result)}>{shortResult(e.result)}</Badge><span className="m">{sumOf(e)} / {MAX}점</span>{openAcc[m] ? <ChevronUp size={14} /> : <ChevronDown size={14} />}</> : <Badge color="grey">미작성</Badge>}
                    </button>
                    {openAcc[m] && e && (
                      <div className="acc-body">
                        {scored.map((q, i) => <div key={q.id} className="row"><span className="fill c-subtle">{i + 1}번 문항</span><span className="m">{e.scores[q.id] ?? '—'} / {q.max}점</span></div>)}
                        <div className="col gap-4"><span className="c-subtle">총평</span><span className="c-muted" style={{ lineHeight: 1.6 }}>{e.summary || '작성한 총평이 없어요'}</span></div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          ) : (
            <>
              <div className="col gap-12"><span className="h7">평가 현황</span>
                <div className="row b2"><span className="fill r">제출한 평가자</span><span className="c-violet m">{team.length} / {OTHERS.length + 1}명</span></div>
                <div className="row b2"><span className="fill r">평균 점수</span><span className="c-violet m">{avg} / {MAX}점</span></div>
                <div className="row gap-6">{['합격', '불합격'].map(r => <Badge key={r} color={resultColor(r)}>{r} {team.filter(e => shortResult(e.result) === r).length}</Badge>)}</div>
              </div>
              <div className="sticky-bottom">
                {decided
                  ? <div className="col gap-12"><div className="row b2"><span className="fill r">최종 결과</span><span className="c-violet m">{stage} {st}</span></div><Button block onClick={undecide}>결과 수정</Button></div>
                  : <div className="col gap-8"><span className="b2 c-subtle">최종 {stage} 결과를 골라주세요</span><div className="row gap-8"><Button className="fill" onClick={() => decide(true)}>합격</Button><Button className="fill" onClick={() => decide(false)}>불합격</Button></div></div>}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
