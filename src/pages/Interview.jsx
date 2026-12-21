import { useLayoutEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronDown, ChevronUp, Plus } from 'lucide-react'
import { useStore, memberName } from '../store.jsx'
import { ME, docQuestions, docAnswer } from '../data/mock.js'
import { Badge, BackLink, Button, ScoreInput, Select, UnderTabs, resultColor } from '../components/ui.jsx'
import { Comments, InfoBar } from './DocEval.jsx'

const OTHERS = ['m2', 'm3', 'm4']
const emptyRecord = cur => ({ ended: false, cur, memo: '', answers: {}, tails: {}, comments: {}, evals: {} })

export default function Interview() {
  const { id } = useParams()
  const nav = useNavigate()
  const { state, update, toast } = useStore()
  const [rail, setRail] = useState('질문지')
  const [tab, setTab] = useState('내 평가')
  const [openAcc, setOpenAcc] = useState({})
  const [tailDraft, setTailDraft] = useState(null)
  const a = state.applicants.find(x => x.id === id)
  if (!a) return <div className="empty">지원자를 찾을 수 없어요</div>

  const sections = state.sections.map(s => s.key === 'personal'
    ? { ...s, questions: (state.personal[id] || []).map(q => ({ ...q })) }
    : s.key === 'part' ? { ...s, badge: a.part } : s)
  const flat = sections.flatMap(s => s.questions.map(q => ({ ...q, sec: s })))
  const rec = state.records[id] || emptyRecord(flat.find(q => !q.script)?.id)
  const curIdx = Math.max(0, flat.findIndex(q => q.id === rec.cur))
  const cur = flat[curIdx]
  const mine = rec.evals[ME] || { scores: {}, result: '', summary: '', submitted: false }
  const myTotal = Object.values(mine.scores).reduce((s, v) => s + (Number(v) || 0), 0)
  const st = a.status.면접
  const decided = st === '합격' || st === '불합격'
  const view = mine.submitted ? tab : '내 평가' // 내 평가를 제출해야 다른 탭이 열림
  const team = [{ m: ME, ...mine, total: myTotal }, ...OTHERS.map(m => rec.evals[m] && { m, ...rec.evals[m] })].filter(t => t?.submitted)
  const avg = team.length ? Math.round(team.reduce((s, t) => s + (Number(t.total) || 0), 0) / team.length) : 0

  const setRec = fn => update(s => {
    s.records[id] ??= emptyRecord(rec.cur); fn(s.records[id])
  })
  const setMine = fn => setRec(r => { r.evals[ME] ??= { scores: {}, result: '', summary: '', submitted: false }; fn(r.evals[ME]) })
  const goto = i => { if (i >= 0 && i < flat.length) setRec(r => { r.cur = flat[i].id }) }
  const end = () => { update(s => { s.records[id] ??= emptyRecord(rec.cur); s.records[id].ended = true; s.applicants.find(x => x.id === id).status.면접 = '미제출' }); toast('면접을 종료했어요. 이제 평가를 작성해 주세요') }
  const decide = pass => {
    update(s => { const ap = s.applicants.find(x => x.id === id); ap.status.면접 = pass ? '합격' : '불합격'; if (pass) { ap.stage = '인큐베이팅'; ap.status.인큐베이팅 = '인큐베이팅 중' } })
  }
  const undecide = () => update(s => { const ap = s.applicants.find(x => x.id === id); ap.status.면접 = '미제출'; ap.stage = '면접'; delete ap.status.인큐베이팅 })
  const doneIdx = flat.findIndex(q => q.id === rec.cur)
  // 타임라인 레일: 첫 점~마지막 점 한 줄 + 진행 레일(레일 전체 길이 기준 그라디언트, 현재 질문까지 드러냄)
  // 진행 레일은 질문을 옮길 때만 스르륵 채워지고, 첫 진입·창 크기 변경 때는 바로 맞춘다.
  const tlRef = useRef(null)
  const [railPos, setRailPos] = useState(null)
  const measureRail = () => {
    const el = tlRef.current
    if (!el) return setRailPos(null)
    const dots = [...el.querySelectorAll('.tl-q')]
    if (dots.length < 2) return setRailPos(null)
    const y = d => d.offsetTop + 19 // 점 중심
    const top = y(dots[0]), end = y(dots[dots.length - 1])
    dots.forEach(d => d.style.setProperty('--t', ((y(d) - top) / (end - top)).toFixed(3))) // 점 색 = 같은 위치의 레일 색
    const cur = el.querySelector('.tl-q.cur')
    setRailPos({ top, end, cur: cur ? y(cur) : null })
  }
  const holdStill = () => {
    const el = tlRef.current
    if (!el) return
    el.classList.add('tl-still')
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('tl-still')))
  }
  // 질문지 목록 자동 스크롤: 패널 아래 20%는 비워 둔다(목록 끝이 80% 선 위로 올라가지 않음).
  // 현재 질문이 위쪽 80% 안에 있으면 그대로 두고, 아래 20%로 들어가면 80% 선까지만 올리고,
  // 위로 가려지면 바로 앞 항목까지 보일 만큼만 내린다. 사용자가 직접 스크롤하지 않아도 됨.
  const followCur = smooth => {
    const el = tlRef.current
    if (!el || getComputedStyle(el).overflowY === 'visible') return
    el.style.paddingBottom = Math.round(el.clientHeight * 0.25) + 'px'
    const items = [...el.querySelectorAll('.tl-sec, .tl-q')]
    const i = items.findIndex(n => n.classList.contains('cur'))
    if (i < 0) return updateFade()
    const cur = items[i], st = el.scrollTop, line = el.clientHeight * 0.75
    const bottom = cur.offsetTop + cur.offsetHeight - st
    const topWanted = (i > 0 ? items[i - 1].offsetTop : 0) - 12
    let top = st
    if (bottom > line) top = st + (bottom - line)
    else if (topWanted < st) top = Math.max(0, topWanted)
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
  useLayoutEffect(() => { holdStill(); measureRail(); followCur(false) }, [rail]) // 첫 진입·탭 전환: 동작 없이
  useLayoutEffect(() => { measureRail(); followCur(true) }, [rec.cur, flat.length]) // 질문 이동: 채워지는 동작
  useLayoutEffect(() => {
    const el = tlRef.current
    if (!el) return
    let last = null
    const ro = new ResizeObserver(([e]) => {
      const b = e.borderBoxSize?.[0]
      const w = Math.round(b ? b.inlineSize : e.contentRect.width), h = Math.round(b ? b.blockSize : e.contentRect.height)
      if (last && last.w !== w) { holdStill(); measureRail(); followCur(false) } // 폭이 바뀌면 줄바꿈이 달라져 즉시 맞춤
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
        <InfoBar items={[['이름', a.name], ['심사 상태', st], ['학번', a.studentId], ['학과', a.dept], ['현재 학기', a.semester], ['출생년도', a.birth], ['지원일', a.appliedAt]]} />
      </div>
      <div className="body-row stretch iv-row">
        <div className="panel col gap-4 iv-rail" style={{ width: 44, flex: 'none', alignSelf: 'flex-start' }}>
          {['질문지', '지원서'].map(t => (
            <button key={t} onClick={() => setRail(t)} className="b2 m" style={{ writingMode: 'vertical-lr', padding: '10px 0', borderRadius: 4, letterSpacing: 2, background: rail === t ? 'var(--violet-50)' : undefined, color: rail === t ? 'var(--violet-600)' : 'var(--text-muted)' }}>{t}</button>
          ))}
        </div>
        <section className="panel col iv-list" style={{ width: 360, flex: 'none' }}>
          <div className="row" style={{ padding: '18px 20px', borderBottom: '1px solid var(--line)' }}>
            <span className="h7 fill">{rail === '질문지' ? '면접 질문지' : '지원서'}</span>
            {rail === '질문지' && <Button size="sm" variant="transparent" onClick={() => nav(`/applicants/${id}/questionnaire`)}>질문지 수정</Button>}
          </div>
          {rail === '질문지' ? (
            <div className="timeline tl-scroll" ref={tlRef} style={{ padding: '12px 0' }} onScroll={updateFade}>
              {railPos && <span className="tl-rail" style={{ top: railPos.top, height: railPos.end - railPos.top }} />}
              {railPos && <span className="tl-prog" style={{ top: railPos.top, height: (railPos.cur ?? railPos.top) - railPos.top }}><span style={{ height: railPos.end - railPos.top }} /></span>}
              {sections.map(s => (
                <div key={s.key}>
                  <div className="tl-sec">{s.name}{s.badge && <Badge color={s.key === 'personal' ? 'violet' : 'grey'}>{s.badge}</Badge>}</div>
                  {s.questions.length === 0 && <div className="tl-q c-disabled">질문이 없어요</div>}
                  {s.questions.map(q => {
                    const i = flat.findIndex(f => f.id === q.id)
                    return <button key={q.id} className={`tl-q ${q.id === rec.cur ? 'cur' : i < doneIdx ? 'done' : ''}`} onClick={() => goto(i)}>{s.key === 'personal' && q.from ? `${q.from}: ` : ''}{q.text}</button>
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
          <div className="col gap-12" style={{ padding: '28px 32px', borderBottom: '1px solid var(--line)' }}>
            <span className="cap m c-subtle">{cur.sec.name}</span>
            <span className="h6">{cur.text}</span>
            {cur.follow?.filter(Boolean).length > 0 && <div className="b2 c-subtle" style={{ lineHeight: 1.6 }}>{cur.follow.filter(Boolean).map((f, i) => <div key={i}>{f}</div>)}</div>}
            {cur.tags?.length > 0 && <div className="row gap-8"><span className="cap c-subtle">요구조건</span>{cur.tags.map(t => <span key={t} className="tag">{t}</span>)}</div>}
          </div>
          <div className="col gap-16 fill" style={{ padding: '24px 32px', overflow: 'auto' }}>
            <span className="h7">답변 기록</span>
            <textarea className="textarea" style={{ minHeight: rec.ended ? 88 : 220 }} placeholder="지원자의 답변을 기록하세요" value={rec.answers[cur.id] || ''} onChange={e => setRec(r => { r.answers[cur.id] = e.target.value })} />
            {(rec.tails[cur.id] || []).map((t, i) => (
              <div key={i} className="col gap-8" style={{ background: 'var(--bg-table)', borderRadius: 4, padding: '12px 14px' }}>
                <div className="row gap-8"><Badge>꼬리 질문</Badge><span className="b1 sb">{t.q}</span></div>
                <span className="b2 c-subtle">{t.a}</span>
              </div>
            ))}
            {tailDraft ? (
              <div className="col gap-8" style={{ background: 'var(--bg-table)', borderRadius: 4, padding: 12 }}>
                <input className="input" autoFocus placeholder="꼬리 질문" value={tailDraft.q} onChange={e => setTailDraft(d => ({ ...d, q: e.target.value }))} />
                <input className="input" placeholder="답변 요약" value={tailDraft.a} onChange={e => setTailDraft(d => ({ ...d, a: e.target.value }))} />
                <div className="row gap-8" style={{ justifyContent: 'flex-end' }}><Button size="sm" variant="transparent" onClick={() => setTailDraft(null)}>취소</Button>
                  <Button size="sm" variant="primary" disabled={!tailDraft.q.trim()} onClick={() => { setRec(r => { (r.tails[cur.id] ??= []).push(tailDraft) }); setTailDraft(null) }}>기록</Button></div>
              </div>
            ) : <div><Button size="sm" variant="transparent" onClick={() => setTailDraft({ q: '', a: '' })}><Plus size={14} />꼬리 질문 기록</Button></div>}
            {rec.ended && (
              <div className="col gap-16" style={{ marginTop: 12 }}>
                <span className="h7">댓글 <span className="b1 r c-subtle">{(rec.comments[cur.id] || []).length}</span></span>
                <Comments state={state} list={rec.comments[cur.id]}
                  onAdd={t => setRec(r => { (r.comments[cur.id] ??= []).push({ id: 'ic' + Date.now(), author: ME, time: '방금', text: t, replies: [] }) })}
                  onReply={(cid, t) => setRec(r => { r.comments[cur.id].find(c => c.id === cid).replies.push({ author: ME, time: '방금', text: t }) })} />
              </div>
            )}
          </div>
          <div className="row" style={{ padding: '12px 24px', borderTop: '1px solid var(--line)' }}>
            <Button disabled={curIdx === 0} onClick={() => goto(curIdx - 1)}>이전 질문</Button><span className="spacer" />
            <Button variant="subprimary" disabled={curIdx === flat.length - 1} onClick={() => goto(curIdx + 1)}>다음 질문</Button>
          </div>
        </section>

        <section className="panel col gap-24 iv-side" style={{ width: 380, flex: 'none', padding: '24px 20px' }}>
          {!rec.ended ? (
            <>
              <span className="h7">내 메모</span>
              <div className="field"><span className="label">메모</span><textarea className="textarea" style={{ minHeight: 140 }} placeholder="메모를 입력하세요" value={rec.memo} onChange={e => setRec(r => { r.memo = e.target.value })} /></div>
              <div className="sticky-bottom"><Button block variant="primary" onClick={end}>면접 종료</Button></div>
            </>
          ) : (
            <>
              <UnderTabs tabs={['내 평가', '다른 평가자 평가', '결과 결정']} value={view} onChange={setTab}
                locked={mine.submitted ? [] : ['다른 평가자 평가', '결과 결정']} lockedHint="내 평가를 제출하면 열려요" />
              {view === '결과 결정' ? (
                <>
                  <div className="col gap-12"><span className="h7">평가 현황</span>
                    <div className="row b2"><span className="fill r">제출한 평가자</span><span className="c-violet m">{team.length} / {OTHERS.length + 1}명</span></div>
                    <div className="row b2"><span className="fill r">평균 점수</span><span className="c-violet m">{avg} / 100점</span></div>
                    <div className="row gap-6">{['합격', '보류', '불합격'].map(r => <Badge key={r} color={resultColor(r)}>{r} {team.filter(t => t.result === r).length}</Badge>)}</div>
                  </div>
                  <div className="sticky-bottom">
                    {decided
                      ? <div className="col gap-12"><div className="row b2"><span className="fill r">최종 결과</span><span className="c-violet m">면접 {st}</span></div><Button block onClick={undecide}>결과 수정</Button></div>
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
