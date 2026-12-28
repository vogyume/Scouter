import { useLayoutEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { MessageSquare, MessageSquarePlus, MoreVertical, Pencil, Trash2, ChevronDown, ChevronUp } from 'lucide-react'
import { useStore, memberName } from '../store.jsx'
import { ME, docQuestions, docAnswer, taskQuestions, taskAnswer } from '../data/mock.js'
import { Badge, BackLink, Button, ScoreInput, Select, UnderTabs, resultColor, useClickOutside } from '../components/ui.jsx'

export function InfoBar({ items }) {
  return (
    <div className="info-bar">
      {items.map(([k, v], i) => (
        <span key={k} className="row gap-12">{i > 0 && <i />}<span><span className="k">{k}</span><span className="v" style={k === '심사 상태' ? { color: 'var(--violet-600)' } : undefined}>{v}</span></span></span>
      ))}
    </div>
  )
}

// 메모·답글 수정과 삭제. rid가 없으면 메모, 있으면 그 답글
const pick = (list, cid, rid) => { const c = list.find(x => x.id === cid); return rid == null ? c : c.replies[rid] }
export const editMemo = (list, cid, rid, text) => Object.assign(pick(list, cid, rid), { text, edited: true })
export const removeMemo = (list, cid, rid) => {
  const i = list.findIndex(x => x.id === cid)
  if (rid != null) list[i].replies.splice(rid, 1)
  else if (list[i].replies?.length) { list[i].deleted = true; list[i].text = '' } // 답글이 있으면 답글은 남긴다
  else return list.splice(i, 1)
  if (list[i].deleted && !list[i].replies.length) list.splice(i, 1)
}
export const memoCount = list => (list || []).filter(c => !c.deleted).length

// 내 메모 오른쪽 위 점 3개 메뉴
function MemoMenu({ onEdit, onDelete }) {
  const [open, setOpen] = useState(false)
  const ref = useRef()
  useClickOutside(ref, () => setOpen(false))
  return (
    <span className="memo-more" ref={ref} onKeyDown={e => { if (e.key === 'Escape') setOpen(false) }}>
      <button className="icon-btn" aria-label="메모 더보기" aria-expanded={open} onClick={() => setOpen(o => !o)}><MoreVertical size={16} /></button>
      {open && (
        <div className="more-menu">
          <button onClick={() => { setOpen(false); onEdit() }}><Pencil size={16} />수정하기</button>
          <button onClick={() => { setOpen(false); onDelete() }}><Trash2 size={16} />삭제하기</button>
        </div>
      )}
    </span>
  )
}

function MemoItem({ m, state, onEdit, onDelete }) {
  const [edit, setEdit] = useState(null) // 수정 중인 글
  const save = () => { if (edit.trim()) { if (edit.trim() !== m.text) onEdit(edit.trim()); setEdit(null) } }
  if (m.deleted) return <div className="text c-disabled">삭제된 메모예요</div>
  return (
    <>
      <div className="memo-head"><span className="fill"><span className="who">{memberName(state, m.author)}</span><span className="when">{m.time}{m.edited && ' · 수정됨'}</span></span>
        {m.author === ME && edit == null && <MemoMenu onEdit={() => setEdit(m.text)} onDelete={onDelete} />}</div>
      {edit == null ? <div className="text">{m.text}</div> : (
        <div className="col gap-8">
          <textarea className="textarea memo-input" rows={1} autoFocus aria-label="메모 수정" value={edit} onChange={e => setEdit(e.target.value)}
            onFocus={e => e.target.setSelectionRange(e.target.value.length, e.target.value.length)}
            onKeyDown={e => {
              if (e.nativeEvent.isComposing) return
              if (e.key === 'Escape') setEdit(null)
              else if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); save() }
            }} />
          <div className="row gap-8" style={{ justifyContent: 'flex-end' }}>
            <Button size="sm" variant="transparent" onClick={() => setEdit(null)}>취소</Button>
            <Button size="sm" variant="primary" disabled={!edit.trim()} onClick={save}>저장</Button>
          </div>
        </div>
      )}
    </>
  )
}

// 메모 목록 + 입력. draft/onDraft를 넘기면 쓰던 글을 바깥에서 보관한다(면접: 질문을 옮겨도 유지)
export function Comments({ list = [], onAdd, onReply, onEdit, onDelete, state, placeholder = '메모를 남겨주세요', inputFirst, plain, draft, onDraft }) {
  const [own, setOwn] = useState('')
  const [replyTo, setReplyTo] = useState(null)
  const [replyText, setReplyText] = useState('')
  const text = draft ?? own
  const setText = onDraft ?? setOwn
  const input = (
    <textarea className="textarea memo-input" rows={1} placeholder={placeholder} value={text} onChange={e => setText(e.target.value)}
      onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); if (text.trim()) { onAdd(text.trim()); setText('') } } }} />
  )
  return (
    <div className={`col ${plain ? 'gap-24 memo-plain' : 'gap-12'}`}>
      {inputFirst && input}
      {list.map(c => (
        <div key={c.id} className="comment">
          <MemoItem m={c} state={state} onEdit={t => onEdit(c.id, null, t)} onDelete={() => onDelete(c.id, null)} />
          {!c.deleted && <button className="reply-btn" onClick={() => setReplyTo(replyTo === c.id ? null : c.id)}>답글</button>}
          {c.replies?.map((r, i) => (
            <div key={r.id ?? i} className="comment reply" style={{ marginTop: 6 }}>
              <MemoItem m={r} state={state} onEdit={t => onEdit(c.id, i, t)} onDelete={() => onDelete(c.id, i)} />
            </div>
          ))}
          {replyTo === c.id && !c.deleted && (
            <input className="input" autoFocus placeholder="답글을 입력하고 Enter로 추가" value={replyText} onChange={e => setReplyText(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing && replyText.trim()) { onReply(c.id, replyText.trim()); setReplyText(''); setReplyTo(null) } }} />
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

// 문항 목록 + 선택한 문항 옆 메모 칸 · 처음엔 닫혀 있음 (서류·과제 평가, 질문지 설계 공용)
export function QaComments({ questions, answers, comments = {}, onAdd, onReply, onEdit, onDelete, state }) {
  const [selQ, setSelQ] = useState(null)
  // 메모 칸을 선택한 문항 제목과 같은 높이에 연다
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
  const box = qid => <Comments inputFirst state={state} list={comments[qid]} placeholder="메모를 입력하고 Enter로 추가" onAdd={t => onAdd(qid, t)} onReply={(cid, t) => onReply(qid, cid, t)}
    onEdit={(...a) => onEdit(qid, ...a)} onDelete={(...a) => onDelete(qid, ...a)} />
  return (
    <div className="qa-cm">
      <div className="col gap-48 fill" ref={qColRef}>
        {questions.map((q, i) => {
          const n = memoCount(comments[q.id])
          return (
            <div key={q.id} data-q={q.id} className={`qa-block ${selQ === q.id ? 'sel' : ''}`} onClick={() => setSelQ(q.id)}>
              <div className="qa">
                <span className="qa-num">{i + 1}</span>
                <div className="col gap-16 fill">
                  <div className="row gap-8"><span className="h7 bd fill">{q.title}</span>
                    <button className={`memo-btn ${n > 0 ? 'has' : ''}`} aria-expanded={selQ === q.id} aria-label={selQ === q.id ? '메모 닫기' : n > 0 ? `메모 ${n}개 보기` : '메모 추가'}
                      onClick={e => { e.stopPropagation(); setSelQ(selQ === q.id ? null : q.id) }}>{n > 0 ? <><MessageSquare size={14} />{n}</> : <MessageSquarePlus size={16} />}</button></div>
                  <AnswerText text={answers[q.id]} />
                </div>
              </div>
              {selQ === q.id && <div className="q-comments-inline" onClick={e => e.stopPropagation()}>{box(q.id)}</div>}
            </div>
          )
        })}
      </div>
      {selQ && <div className="col gap-12 q-comments" style={{ '--cm-top': `${cmTop}px` }}>
        <div className="row gap-12 b2 m c-muted">{qIndex + 1}번 문항<span className="fill" style={{ height: 1, background: 'var(--grey-200)' }} /></div>
        {box(selQ)}
      </div>}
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
  const [tab, setTab] = useState(['합격', '불합격'].includes(a?.status[stage]) ? '결과 결정' : '내 평가') // 평가 보기로 들어오면 결과부터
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
  const addReply = (qid, cid, text) => update(s => { s.docComments[key][qid].find(c => c.id === cid).replies.push({ id: 'r' + Date.now(), author: ME, time: '방금', text }) })
  const onEditMemo = (qid, cid, rid, text) => update(s => { editMemo(s.docComments[key][qid], cid, rid, text) })
  const onDeleteMemo = (qid, cid, rid) => update(s => { removeMemo(s.docComments[key][qid], cid, rid) })
  // 면접 평가와 같은 양식: 내 평가를 제출해야 '다른 평가자 평가'·'결과 결정' 탭이 열림
  const st = a.status[stage]
  const decided = st === '합격' || st === '불합격'
  const unlocked = mine.submitted || decided // 결과가 정해졌으면 제출하지 않았어도 볼 수 있음
  const view = unlocked ? tab : '내 평가'
  const sumOf = e => questions.reduce((t, q) => t + (Number(e.scores?.[q.id]) || 0), 0)
  const team = [mine, ...OTHERS.map(m => evals[m])].filter(e => e?.submitted)
  const avg = team.length ? Math.round(team.reduce((s, e) => s + sumOf(e), 0) / team.length) : 0
  const next = stage === '서류' ? '과제' : '면접'

  const decide = pass => update(s => {
    const ap = s.applicants.find(x => x.id === id)
    ap.status[stage] = pass ? '합격' : '불합격'
    if (pass) { ap.stage = next; ap.status[next] = next === '면접' ? '면접 진행 전' : '공지 전' }
  })
  const undecide = () => update(s => { const ap = s.applicants.find(x => x.id === id); ap.status[stage] = isTask ? '제출 완료' : '심사 중'; ap.stage = stage; delete ap.status[next] })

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
          <QaComments key={key} questions={questions} answers={answers} comments={comments} state={state} onAdd={addComment} onReply={addReply} onEdit={onEditMemo} onDelete={onDeleteMemo} />
        </section>

        <section className="panel side-panel" style={{ gap: 28 }}>
          <UnderTabs tabs={['내 평가', '다른 평가자 평가', '결과 결정']} value={view} onChange={setTab}
            locked={unlocked ? [] : ['다른 평가자 평가', '결과 결정']} lockedHint="내 평가를 제출하면 열려요" />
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
                  : <Button block variant="primary" disabled={!valid} onClick={() => { setMine(m => { m.submitted = true }); toast('내 평가를 제출했어요') }}>내 평가 제출하기</Button>}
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
