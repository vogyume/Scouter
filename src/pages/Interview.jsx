import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { useStore, memberName } from '../store.jsx'
import { buildSections, isClosed, isDecided, ivStatus } from '../lib/interview.js'
import { ME, docQuestions, docAnswer } from '../data/mock.js'
import { Badge, BackLink, Button, ScoreInput, Select, UnderTabs, resultColor } from '../components/ui.jsx'
import { Comments, InfoBar, editMemo, memoCount, removeMemo } from './DocEval.jsx'

const OTHERS = ['m2', 'm3', 'm4']
const emptyRecord = cur => ({ ended: false, cur, seen: [], chat: [], comments: {}, evals: {} })

const now = () => new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })

// 면접 진행 중 오른쪽 패널: 면접관끼리 나누는 채팅 (면접을 종료하면 평가 패널로 바뀜)
function Chat({ list = [], state, onSend }) {
  const [text, setText] = useState('')
  const box = useRef(null)
  useLayoutEffect(() => { box.current.scrollTop = box.current.scrollHeight }, [list.length]) // 새 메시지가 보이게
  return (
    <div className="chat">
      <span className="h7" style={{ padding: '0 2px' }}>면접관 채팅</span>
      <div className="chat-list" ref={box} role="log" aria-label="면접관 채팅">
        {list.length === 0 && <span className="b2 c-disabled" style={{ padding: '0 2px' }}>아직 나눈 대화가 없어요</span>}
        {list.map(m => (
          <div key={m.id} className={`chat-msg ${m.author === ME ? 'mine' : ''}`}>
            <span className="chat-who">{memberName(state, m.author)}{m.author === ME && ' (나)'} · {m.time}</span>
            <div className="chat-bubble">{m.text}</div>
          </div>
        ))}
      </div>
      <textarea className="textarea memo-input" rows={1} aria-label="메시지" placeholder="메시지를 입력하고 Enter로 전송" value={text} onChange={e => setText(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); if (text.trim()) { onSend(text.trim()); setText('') } } }} />
    </div>
  )
}

export default function Interview() {
  const { id } = useParams()
  const nav = useNavigate()
  const { state, update, toast } = useStore()
  const [rail, setRail] = useState('질문지')
  const a = state.applicants.find(x => x.id === id)
  const [tab, setTab] = useState(['합격', '불합격'].includes(a?.status.면접) ? '결과 결정' : '내 평가') // 평가 보기로 들어오면 결과부터
  const [openAcc, setOpenAcc] = useState({})
  const [drafts, setDrafts] = useState({}) // 질문별로 쓰던 메모
  // 면접 화면에 들어오면 면접을 시작한 것으로 보고 기록을 만든다(심사 상태: 진행 중)
  const starting = !!a && !state.records[id] && !isClosed(state, a)
  useEffect(() => {
    if (starting) update(s => {
      s.records[id] ??= emptyRecord(buildSections(s, s.applicants.find(x => x.id === id)).flatMap(x => x.questions).find(q => !q.script)?.id)
    })
  }, [starting, id, update])
  if (!a) return <div className="empty">지원자를 찾을 수 없어요</div>

  const sections = state.records[id]?.sections ?? buildSections(state, a) // 끝난 면접은 그때 쓴 질문지로 보여준다
  const flat = sections.flatMap(s => s.questions.map(q => ({ ...q, sec: s })))
  const rec = state.records[id] || emptyRecord(flat.find(q => !q.script)?.id)
  const curIdx = Math.max(0, flat.findIndex(q => q.id === rec.cur))
  const cur = flat[curIdx]
  const mine = rec.evals[ME] || { scores: {}, result: '', summary: '', submitted: false }
  const myTotal = Object.values(mine.scores).reduce((s, v) => s + (Number(v) || 0), 0)
  const st = a.status.면접
  const decided = isDecided(st)
  const ended = rec.ended || decided
  const unlocked = mine.submitted || decided
  const view = unlocked ? tab : '내 평가' // 내 평가를 제출해야 다른 탭이 열림
  const team = [{ m: ME, ...mine, total: myTotal }, ...OTHERS.map(m => rec.evals[m] && { m, ...rec.evals[m] })].filter(t => t?.submitted)
  const avg = team.length ? Math.round(team.reduce((s, t) => s + (Number(t.total) || 0), 0) / team.length) : 0

  const setRec = fn => update(s => {
    s.records[id] ??= emptyRecord(rec.cur); fn(s.records[id])
  })
  const setMine = fn => setRec(r => { r.evals[ME] ??= { scores: {}, result: '', summary: '', submitted: false }; fn(r.evals[ME]) })
  const goto = i => { if (i >= 0 && i < flat.length) setRec(r => { r.seen = [...new Set([...(r.seen || []), r.cur])]; r.cur = flat[i].id }) }
  const end = () => { update(s => { s.records[id] ??= emptyRecord(rec.cur); s.records[id].ended = true; s.records[id].sections = structuredClone(sections) }); toast('면접을 종료했어요. 이제 평가를 작성해 주세요') }
  const decide = pass => {
    update(s => { const ap = s.applicants.find(x => x.id === id); ap.status.면접 = pass ? '합격' : '불합격'; if (pass) { ap.stage = '인큐베이팅'; ap.status.인큐베이팅 = '인큐베이팅 중' } })
  }
  const undecide = () => update(s => { const ap = s.applicants.find(x => x.id === id); ap.status.면접 = '진행 전'; ap.stage = '면접'; delete ap.status.인큐베이팅 })
  const seen = rec.seen || [] // 이미 다녀온 질문. 순서대로 묻지 않을 수 있어 위치가 아니라 실제로 연 질문만 표시
  const tlRef = useRef(null)
  // 질문지 목록 자동 스크롤: 패널 아래 20%는 비워 둔다(목록 끝이 80% 선 위로 올라가지 않음).
  // 현재 질문이 위쪽 80% 안에 있으면 그대로 두고, 아래 20%로 들어가면 80% 선까지만 올리고,
  // 위로 가려지면 바로 앞 항목까지 보일 만큼만 내린다. 사용자가 직접 스크롤하지 않아도 됨.
  const followCur = smooth => {
    const el = tlRef.current
    if (!el || getComputedStyle(el).overflowY === 'visible') return
    el.style.paddingBottom = Math.round(el.clientHeight * 0.2) + 'px'
    const cur = el.querySelector('.tl-q.cur')
    if (!cur) return updateFade()
    // 질문 위치만으로 스크롤 값을 정해 내려갈 때와 올라갈 때 같은 자리에 오도록 한다
    // 아래끝을 60% 선에 맞추고(그 위 질문은 스크롤 0), 끝에서는 하단 20% 여백에서 멈춘다
    const st = el.scrollTop, max = el.scrollHeight - el.clientHeight
    const top = Math.min(max, Math.max(0, cur.offsetTop + cur.offsetHeight - el.clientHeight * 0.6))
    if (Math.abs(top - st) < 1) return updateFade()
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({ top, behavior: smooth && !reduce ? 'smooth' : 'auto' })
    updateFade()
  }
  // 위·아래로 가려진 질문이 있을 때만 가장자리 페이드
  const updateFade = () => {
    const el = tlRef.current
    if (!el) return
    const reserve = parseFloat(el.style.paddingBottom) || 0
    el.classList.toggle('fade-top', el.scrollTop > 1)
    el.classList.toggle('fade-bottom', el.scrollTop + el.clientHeight < el.scrollHeight - reserve - 1)
  }
  useLayoutEffect(() => { followCur(false) }, [rail]) // 첫 진입·탭 전환: 동작 없이
  useLayoutEffect(() => { followCur(true) }, [rec.cur, flat.length]) // 질문 이동: 부드럽게
  useLayoutEffect(() => {
    const el = tlRef.current
    if (!el) return
    let last = null
    const ro = new ResizeObserver(([e]) => {
      const b = e.borderBoxSize?.[0]
      const w = Math.round(b ? b.inlineSize : e.contentRect.width), h = Math.round(b ? b.blockSize : e.contentRect.height)
      if (last && last.w !== w) { followCur(false) } // 폭이 바뀌면 줄바꿈이 달라져 즉시 맞춤
      else if (last && last.h !== h) followCur(true) // 높이만 바뀌면(가운데 내용 길이 차이) 같은 규칙으로 부드럽게
      last = { w, h }
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [rail])

  return (
    <div className="page">
      <div className="page-header" style={{ paddingRight: 0 }}>
        <BackLink to="/applicants?tab=면접">지원자 목록</BackLink>
        <span className="spacer" />
        <InfoBar items={[['이름', a.name], ['심사 상태', ivStatus(state, a)], ['학번', a.studentId], ['학과', a.dept], ['현재 학기', a.semester], ['출생년도', a.birth], ['지원일', a.appliedAt]]} />
      </div>
      <div className="body-row stretch iv-row">
        <div className="panel col gap-4 iv-rail" style={{ width: 44, flex: 'none', alignSelf: 'flex-start' }}>
          {['질문지', '지원서'].map(t => (
            <button key={t} onClick={() => setRail(t)} className="b2 m" style={{ writingMode: 'vertical-lr', padding: '10px 0', borderRadius: 'var(--r-sm)', letterSpacing: 2, background: rail === t ? 'var(--violet-50)' : undefined, color: rail === t ? 'var(--violet-600)' : 'var(--text-muted)' }}>{t}</button>
          ))}
        </div>
        <section className="panel col iv-list" style={{ width: 360, flex: 'none' }}>
          <div className="row" style={{ padding: '18px 20px', borderBottom: '1px solid var(--line)' }}>
            <span className="h7 fill">{rail === '질문지' ? '면접 질문지' : '지원서'}</span>
            {rail === '질문지' && <Button size="sm" variant="transparent" style={{ borderRadius: 'var(--r-sm)', marginRight: -10 }} /* 버튼 상자가 아니라 글자 끝을 여백에 맞춘다 */ onClick={() => nav(`/applicants/${id}/questionnaire`)}>질문지 수정</Button>}
          </div>
          {rail === '질문지' ? (
            <div className="timeline tl-scroll" ref={tlRef} style={{ padding: '16px 0' }} onScroll={updateFade}>
              {sections.map(s => (
                <div key={s.key} className="tl-group">
                  <div className="tl-sec">{s.name}{s.badge && <Badge color={s.key === 'personal' ? 'violet' : 'grey'}>{s.badge}</Badge>}</div>
                  {s.questions.length === 0 && <div className="tl-q c-disabled">질문이 없어요</div>}
                  {s.questions.map(q => {
                    const i = flat.findIndex(f => f.id === q.id)
                    return <button key={q.id} className={`tl-q ${q.id === rec.cur ? 'cur' : seen.includes(q.id) ? 'done' : ''}`} onClick={() => goto(i)}>{s.key === 'personal' && q.from ? `${q.from}: ` : ''}{q.text}</button>
                  })}
                </div>
              ))}
            </div>
          ) : (
            <div className="col gap-24" style={{ padding: 20 }}>
              {docQuestions.map((q, i) => <div key={q.id} className="col gap-8"><span className="b2 sb">{i + 1}. {q.title}</span><span className="b2 c-muted" style={{ whiteSpace: 'pre-line', lineHeight: 1.6 }}>{docAnswer[q.id]}</span></div>)}
            </div>
          )}
        </section>

        <section className="panel col fill">
          <div className="col gap-16" style={{ padding: '28px 32px 24px', borderBottom: '1px solid var(--line)' }}>
            <div className="col gap-12">
              <span className="b2 m c-muted">{cur.sec.name}</span>
              <span className="h6">{cur.text}</span>
            </div>
            {(cur.tags?.length > 0 || !ended) && (
              <div className="col gap-12">
                {cur.tags?.length > 0 && <div className="row gap-6" style={{ flexWrap: 'wrap' }}><span className="cap m c-muted q-info">요구조건</span>{cur.tags.map(t => <span key={t} className="tag">{t}</span>)}</div>}
                {/* 질문자는 면접을 진행하면서 지원자마다 정한다 */}
                {!ended && <div className="row gap-6"><span className="cap m c-muted q-info">질문자</span>
                  <Select key={cur.id} label="질문자" size="xs" width={120} value={rec.askers?.[cur.id] ?? ''}
                    options={[{ value: '', label: '미할당' }, ...[ME, ...OTHERS].map(m => ({ value: m, label: memberName(state, m) }))]}
                    onChange={v => setRec(r => { (r.askers ??= {})[cur.id] = v })} /></div>}
              </div>
            )}
          </div>
          <div className="col gap-16 fill" style={{ padding: '24px 32px', overflow: 'auto' }}>
            <span className="h7">메모 <span className="b1 r c-subtle">{memoCount(rec.comments[cur.id])}</span></span>
            <Comments key={cur.id} plain state={state} list={rec.comments[cur.id]}
              draft={drafts[cur.id] || ''} onDraft={t => setDrafts(d => ({ ...d, [cur.id]: t }))}
              onAdd={t => setRec(r => { (r.comments[cur.id] ??= []).push({ id: 'ic' + Date.now(), author: ME, time: '방금', text: t, replies: [] }) })}
              onReply={(cid, t) => setRec(r => { r.comments[cur.id].find(c => c.id === cid).replies.push({ id: 'r' + Date.now(), author: ME, time: '방금', text: t }) })}
              onEdit={(cid, rid, t) => setRec(r => { editMemo(r.comments[cur.id], cid, rid, t) })}
              onDelete={(cid, rid) => setRec(r => { removeMemo(r.comments[cur.id], cid, rid) })} />
          </div>
          <div className="row" style={{ padding: '12px 24px', borderTop: '1px solid var(--line)' }}>
            <Button disabled={curIdx === 0} onClick={() => goto(curIdx - 1)}>이전 질문</Button><span className="spacer" />
            {!ended && curIdx === flat.length - 1
              ? <Button variant="primary" onClick={end}>면접 종료</Button>
              : curIdx < flat.length - 1 && <Button variant="subprimary" onClick={() => goto(curIdx + 1)}>다음 질문</Button>}
          </div>
        </section>

        <section className="panel col gap-24 iv-side" style={{ width: 380, flex: 'none', padding: '24px 20px' }}>
          {!ended ? (
            <Chat list={rec.chat} state={state} onSend={text => setRec(r => { (r.chat ??= []).push({ id: 'ch' + Date.now(), author: ME, time: now(), text }) })} />
          ) : (
            <>
              <UnderTabs tabs={['내 평가', '다른 평가자 평가', '결과 결정']} value={view} onChange={setTab}
                locked={unlocked ? [] : ['다른 평가자 평가', '결과 결정']} lockedHint="내 평가를 제출하면 열려요" />
              {view === '결과 결정' ? (
                <>
                  <div className="col gap-12"><span className="h7">평가 현황</span>
                    <div className="row b2"><span className="fill r">제출한 평가자</span><span className="c-violet m">{team.length} / {OTHERS.length + 1}명</span></div>
                    <div className="row b2"><span className="fill r">평균 점수</span><span className="c-violet m">{avg} / 100점</span></div>
                    <div className="row gap-6">{['합격', '보류', '불합격'].map(r => <Badge key={r} color={resultColor(r)}>{r} {team.filter(t => t.result === r).length}</Badge>)}</div>
                  </div>
                  <div className="sticky-bottom">
                    {decided
                      ? <div className="col gap-12"><div className="row b2"><span className="fill r">최종 결과</span><span className="c-violet m">{st}</span></div><Button block onClick={undecide}>결과 수정</Button></div>
                      : <div className="col gap-8"><span className="b2 c-subtle">최종 면접 결과를 골라주세요</span><div className="row gap-8"><Button className="fill" onClick={() => decide(true)}>합격</Button><Button className="fill" onClick={() => decide(false)}>불합격</Button></div></div>}
                  </div>
                </>
              ) : view === '내 평가' ? (
                <>
                  <div className="col gap-12"><span className="h7">점수</span>
                    {cur.max > 0
                      ? <span className="row gap-6 b2 c-subtle"><ScoreInput value={mine.scores[cur.id]} max={cur.max} disabled={mine.submitted} onChange={v => setMine(m => { m.scores[cur.id] = v })} />/ {cur.max}점</span>
                      : <span className="b2 c-subtle">배점이 없는 질문이에요</span>}
                  </div>
                  <div className="row b2"><span className="fill r">내 점수 합계</span><span className="c-violet m">{myTotal} / 100점</span></div>
                  <div className="col gap-12"><span className="h7">평가 결과</span>
                    <Select value={mine.result} placeholder="합격 / 보류 / 불합격" options={['합격', '보류', '불합격']} onChange={v => !mine.submitted && setMine(m => { m.result = v })} /></div>
                  <div className="col gap-12"><span className="h7">총평</span>
                    <textarea className="textarea" placeholder="기록을 참고해 총평을 작성해주세요." disabled={mine.submitted} value={mine.summary} onChange={e => setMine(m => { m.summary = e.target.value })} /></div>
                  {mine.submitted
                    ? <Button block onClick={() => setMine(m => { m.submitted = false })}>내 평가 수정</Button>
                    : <Button block variant="primary" disabled={!mine.result || !mine.summary.trim()} onClick={() => { setMine(m => { m.submitted = true }); toast('내 평가를 제출했어요') }}>내 평가 제출</Button>}
                </>
              ) : (
                <div className="card">
                  {OTHERS.map(m => {
                    const e = rec.evals[m]
                    return (
                      <div key={m} className="accordion-item">
                        <button className="acc-head" onClick={() => e && setOpenAcc(o => ({ ...o, [m]: !o[m] }))}>
                          <span className="r fill" style={{ textAlign: 'left' }}>{memberName(state, m)}</span>
                          {e?.submitted ? <><Badge color={resultColor(e.result)}>{e.result}</Badge><span className="m">{e.total} / 100점</span>{openAcc[m] ? <ChevronUp size={14} /> : <ChevronDown size={14} />}</> : <Badge color="grey">미작성</Badge>}
                        </button>
                        {openAcc[m] && e && (
                          <div className="acc-body">
                            <div className="row"><span className="fill c-subtle">점수</span><span className="m">{e.scores[cur.id] ?? '—'} / {cur.max || 0}점</span></div>
                            <div className="col gap-4"><span className="c-subtle">총평</span><span className="c-muted" style={{ lineHeight: 1.6 }}>{e.summary}</span></div>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  )
}
