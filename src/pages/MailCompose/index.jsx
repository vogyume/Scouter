import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ChevronDown, X } from 'lucide-react'
import { useStore } from '../../store.jsx'
import { BackLink, Button, Select } from '../../components/ui.jsx'
import MailEditor from '../../components/MailEditor.jsx'
import VarPanel from '../../components/VarPanel.jsx'
import { hm, monthDay } from '../../lib/date.js'
import { AUTO_VARS, SCHEDULE_VARS, customVarsOf, fillText, usesVar, varValue } from '../../lib/mailVars.js'
import MailText from './MailText.jsx'
import Recipients from './Recipients.jsx'
import ReserveModal from './ReserveModal.jsx'
import VarFill from './VarFill.jsx'

const NEED_SCHEDULE = '면접 일정 및 장소를 먼저 등록해 주세요.'

// 메일 작성(mode: send)과 템플릿 작성(mode: template)
export default function MailCompose({ mode }) {
  const isTpl = mode === 'template'
  const { state, api, toast } = useStore()
  const nav = useNavigate()
  const [sp] = useSearchParams()
  const editTpl = state.templates.find(t => t.id === sp.get('id'))
  const startTpl = editTpl || (isTpl ? null : state.templates.find(t => t.id === sp.get('tpl')))
  const [tplId, setTplId] = useState(startTpl?.id ?? '')
  const first = state.templates.find(t => t.id === tplId)
  const [name, setName] = useState(editTpl ? editTpl.name : first && isTpl ? `${first.name} (복사본)` : '')
  const [subject, setSubject] = useState(first?.subject ?? '')
  const [body, setBody] = useState(first?.body ?? '')
  const [to, setTo] = useState(() => (sp.get('to')?.split(',') ?? ['a1', 'a2']).filter(id => state.applicants.some(a => a.id === id)))
  const [bcc, setBcc] = useState(['m2', 'm3', 'm4', 'm5', 'm6'])
  const [view, setView] = useState('편집')
  const [vals, setVals] = useState({}) // 직접 입력 변수 값: 공통은 { 변수: 값 }, 사람마다 다르면 { 변수: { 지원자: 값 } }
  const [customs, setCustoms] = useState(() => customVarsOf(startTpl))
  const [reserving, setReserving] = useState(false)
  const [pending, setPending] = useState(null)
  const [slash, setSlash] = useState(false)
  const bodyRef = useRef(), subjectRef = useRef(), target = useRef('body') // 변수를 넣을 곳: 마지막으로 누른 편집기
  const vars = useMemo(() => [...AUTO_VARS, ...customs], [customs])
  const people = to.map(id => state.applicants.find(a => a.id === id)).filter(Boolean)

  const applyTpl = id => {
    const t = state.templates.find(x => x.id === id)
    setTplId(id); setSubject(t?.subject ?? ''); setBody(t?.body ?? ''); setCustoms(customVarsOf(t)); setPending(null)
    if (isTpl && !editTpl) setName(t ? `${t.name} (복사본)` : '')
  }
  const pickTpl = id => { if (body.trim() && body !== first?.body) setPending(id); else applyTpl(id) }

  const valueOf = (v, a) => varValue(v, a, vals, state.members)
  const used = v => usesVar(subject, v.name) || usesVar(body, v.name)
  const missing = customs.filter(v => used(v) && (v.per ? people.some(a => !valueOf(v, a)) : !valueOf(v)))
  const noSchedule = !isTpl && vars.some(v => SCHEDULE_VARS.includes(v.name) && used(v) && people.some(a => !valueOf(v, a)))
  useEffect(() => { if (noSchedule) toast(NEED_SCHEDULE) }, [noSchedule, toast])
  const insert = v => {
    if (!isTpl && SCHEDULE_VARS.includes(v.name) && people.some(a => !valueOf(v, a))) return toast(NEED_SCHEDULE)
    ;(target.current === 'subject' ? subjectRef : bodyRef).current?.insertVar(v)
  }

  const addVar = v => setCustoms(c => [...c, v])
  const setVal = (varName, value, applicantId) => setVals(o => ({ ...o, [varName]: applicantId ? { ...o[varName], [applicantId]: value } : value }))

  const saveTemplate = () => {
    const tname = isTpl ? name.trim() : `${subject.trim() || '제목 없음'} 템플릿`
    api.templates.save(editTpl?.id, { name: tname, subject, body, vars: customs })
    toast(isTpl ? '템플릿을 저장했어요' : '쓴 메일을 템플릿으로 저장했어요')
    if (isTpl) nav('/mail/templates')
  }
  const send = at => { // at 이 있으면 예약
    api.mails.send(people.map(a => ({ name: a.name, subject: fillText(subject, vars, v => valueOf(v, a)), body: fillText(body, vars, v => valueOf(v, a)) })), at)
    toast(at ? `${to.length}명에게 ${monthDay(at)} ${hm(at)}에 보내도록 예약했어요` : `${to.length}명에게 메일을 보냈어요`); nav('/mail/sent')
  }
  const ready = to.length > 0 && subject.trim() && body.trim() && !missing.length && !noSchedule
  const viewing = people.find(a => a.id === view) // 미리보기 중인 받는사람. 받는사람에서 빠지면 편집으로 돌아온다

  const varChips = (
    <div className="row gap-6" style={{ flexWrap: 'wrap', padding: '8px 0' }}>
      <span className="b2 c-muted" style={{ marginRight: 4 }}>변수 넣기</span>
      {vars.map(v => <button key={v.name} className={`var-chip ${v.per ? 'per' : ''}`} onMouseDown={e => e.preventDefault()} onClick={() => insert(v)}>{v.name}</button>)}
    </div>
  )

  return (
    <div className="page mail-page">
      <div className="page-header" style={{ paddingRight: 0, gap: 8 }}>
        <BackLink to={isTpl ? '/mail/templates' : '/mail/sent'}>{isTpl ? '템플릿 목록' : '발송 목록'}</BackLink>
        <span className="spacer" />
        {isTpl
          ? <Button variant="primary" disabled={!name.trim() || !subject.trim()} onClick={saveTemplate}>템플릿 저장</Button>
          : <>
              {(noSchedule || missing.length > 0) && <span className="mail-warn">{noSchedule ? NEED_SCHEDULE : '발송하려면 아직 작성되지 않은 변수를 모두 채워주세요.'}</span>}
              <Button onClick={saveTemplate} disabled={!subject.trim()}>템플릿으로 저장</Button>
              <Button onClick={() => toast('멤버1(나)에게 테스트 메일을 보냈어요')} disabled={!ready}>테스트 발송</Button>
              <Button disabled={!ready} onClick={() => setReserving(true)}>예약 발송</Button>
              <Button variant="primary" disabled={!ready} onClick={() => send()}>발송하기</Button>
            </>}
      </div>
      <div className="body-row stretch mail-row">
        <section className="panel fill col" style={{ padding: '16px 32px 20px', minWidth: 0 }}>
          <div className="editor-row">
            <span className="label">{isTpl ? '복사해서 시작' : '템플릿'}</span>
            <div className="fill">
              <Select value={tplId} placeholder={isTpl ? '빈 템플릿 · 처음부터 작성' : '빈 메일로 작성 · 처음부터 작성'} options={state.templates.filter(t => t.id !== editTpl?.id).map(t => ({ value: t.id, label: t.name }))} onChange={pickTpl}
                renderTop={close => <><button className="opt" onClick={() => { pickTpl(''); close() }}>{isTpl ? '빈 템플릿 · 처음부터 작성' : '빈 메일로 작성 · 처음부터 작성'}</button><div className="sep" /></>}
                renderBottom={isTpl ? undefined : close => <><div className="sep" /><button className="opt c-subtle" onClick={() => { close(); nav('/mail/templates') }}>템플릿 관리 ›</button></>} />
            </div>
          </div>
          {pending != null && (
            <div className="row gap-8 b2" style={{ background: 'var(--yellow-50)', borderRadius: 4, padding: '8px 12px', marginTop: 8 }}>
              <span className="fill">쓰던 내용을 고른 템플릿으로 바꿀까요?</span>
              <Button size="sm" variant="primary" onClick={() => applyTpl(pending)}>바꾸기</Button><Button size="sm" variant="transparent" onClick={() => setPending(null)}>그대로 두기</Button>
            </div>
          )}
          {isTpl ? (
            <div className="editor-row"><span className="label">템플릿 이름</span><input className="b2 m fill" style={{ border: 0, outline: 'none', height: 32 }} placeholder="템플릿 이름을 입력하세요" value={name} onChange={e => setName(e.target.value)} /></div>
          ) : (
            <Recipients to={to} onTo={setTo} bcc={bcc} onBcc={setBcc} />
          )}
          <div className="editor-row">{viewing ? <span className="h6 fill" style={{ lineHeight: '36px' }}><MailText text={subject} vars={vars} valueOf={v => valueOf(v, viewing)} /></span>
            : <MailEditor single ref={subjectRef} label="메일 제목" value={subject} onChange={setSubject} vars={vars} placeholder="제목을 입력하세요" onFocus={() => { target.current = 'subject' }} />}</div>
          {!isTpl && (
            <div className="row gap-4 b2" style={{ padding: '10px 0', borderBottom: '1px solid var(--line)' }}>
              <span className="c-subtle" style={{ marginRight: 8 }}>보기</span>
              {[{ id: '편집', name: '편집' }, ...people].map(p => { const on = (viewing?.id ?? '편집') === p.id; return <button key={p.id} className="btn xs" style={{ background: on ? 'var(--grey-op-100)' : undefined, fontWeight: on ? 600 : 400 }} onClick={() => { setView(p.id); setSlash(false) }}>{p.name}</button> })}
            </div>
          )}
          <div className="fill col">
            {!viewing
              ? <MailEditor ref={bodyRef} label="메일 본문" onFocus={() => { target.current = 'body' }} value={body} onChange={setBody} vars={vars} placeholder="본문을 입력하세요" onSlash={() => setSlash(true)} />
              : <div className="editor-body" style={{ whiteSpace: 'pre-wrap' }}><MailText text={body} vars={vars} valueOf={v => valueOf(v, viewing)} /></div>}
          </div>
          {slash && (
            <div className="row gap-6" style={{ padding: '8px 0', flexWrap: 'wrap' }}>
              <span className="b2 c-subtle">넣을 변수를 고르세요</span>
              {vars.map(v => <button key={v.name} className={`var-chip ${v.per ? 'per' : ''}`} onMouseDown={e => e.preventDefault()} onClick={() => { target.current = 'body'; insert(v); setSlash(false) }}>{v.name}</button>)}
              <button className="text-link" onClick={() => setSlash(false)}><X size={12} />닫기</button>
            </div>
          )}
          {!isTpl && !viewing && !slash && varChips}
          <div className="toolbar">
            <span className="row gap-2">15px<ChevronDown size={14} /></span><b>B</b><i>I</i><u>U</u><s>S</s><span>정렬</span><span>이미지</span>
            <span className="spacer" /><span className="c-subtle">/ 입력하여 변수 넣기</span>
          </div>
          <span className="cap c-subtle" style={{ paddingTop: 8 }}>클릭 또는 드래그로 파일 첨부</span>
        </section>

        <section className="panel side-panel" style={{ gap: 16 }}>
          {isTpl ? <VarPanel customs={customs} onInsert={insert} onAdd={addVar} />
            : <VarFill vars={vars} customs={customs} missing={missing} people={people} members={state.members} vals={vals} onChange={setVal} onAdd={addVar} />}
        </section>
      </div>
      {reserving && <ReserveModal count={to.length} onClose={() => setReserving(false)} onReserve={send} />}
    </div>
  )
}
