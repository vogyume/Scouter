import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Plus, X, ChevronDown } from 'lucide-react'
import { useStore } from '../store.jsx'
import { BackLink, Button, Chip, Modal, Select, useClickOutside } from '../components/ui.jsx'
import MailEditor from '../components/MailEditor.jsx'
import TimePicker from '../components/TimePicker.jsx'
import VarPanel, { VarCreate } from '../components/VarPanel.jsx'
import { AUTO_VARS, SCHEDULE_VARS, VAR_TYPES, autoValue, customVarsOf, formatValue, usesVar } from '../lib/mailVars.js'
import { dayKey, hm, toISO } from '../lib/date.js'

const NEED_SCHEDULE = '면접 일정 및 장소를 먼저 등록해 주세요.'
const nowText = () => toISO(new Date()).replace('T', ' ')

// 직접 입력 변수 한 칸 (유형별 입력)
function VarInput({ v, label, value, onChange, members }) {
  if (v.type === '사람') {
    const list = value || []
    return (
      <div className="chip-input">
        {list.map(id => <Chip key={id} onRemove={() => onChange(list.filter(x => x !== id))}>{members.find(m => m.id === id)?.name}</Chip>)}
        <AddPicker label={list.length ? '추가' : '멤버를 선택해주세요'} options={members.filter(m => !list.includes(m.id)).map(m => ({ value: m.id, label: m.name }))} onPick={id => onChange([...list, id])} />
      </div>
    )
  }
  if (v.type === '시간') return <TimePicker label={label} value={value || ''} onChange={onChange} />
  return <input className="input" aria-label={label} type={v.type === '날짜' ? 'date' : v.type === '링크' ? 'url' : 'text'} value={value || ''}
    placeholder={v.type === '링크' ? 'https://' : '값을 입력하세요'} onChange={e => onChange(e.target.value)} />
}

// 예약 발송 시각 고르기
function ReserveModal({ count, onClose, onReserve }) {
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const at = date && time ? `${date}T${time}` : ''
  const past = at && at <= toISO(new Date())
  return (
    <Modal title="예약 발송" popovers onClose={onClose} footer={<><Button onClick={onClose}>취소</Button><Button variant="primary" disabled={!at || past} onClick={() => onReserve(at)}>예약하기</Button></>}>
      <span className="b2 c-muted">{count}명에게 정한 시각에 보내요.</span>
      <div className="row gap-8" style={{ alignItems: 'flex-start' }}>
        <label className="field fill"><span className="label">날짜</span><input className="input" type="date" min={dayKey(new Date())} value={date} onChange={e => setDate(e.target.value)} /></label>
        <div className="field fill"><span className="label">시간</span><TimePicker label="예약 시간" value={time} onChange={setTime} /></div>
      </div>
      {past && <span className="cap c-red">지금보다 뒤의 시각을 골라주세요.</span>}
    </Modal>
  )
}

function AddPicker({ label, options, onPick }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const ref = useRef()
  useClickOutside(ref, () => setOpen(false))
  const list = options.filter(o => o.label.includes(q))
  return (
    <span ref={ref} style={{ position: 'relative' }}>
      {open
        ? <input className="input" autoFocus style={{ width: 180, height: 26 }} placeholder="이름 검색" value={q} onChange={e => setQ(e.target.value)} />
        : <button className="text-link" onClick={() => setOpen(true)}><Plus size={12} />{label}</button>}
      {open && (
        <div className="dropdown" style={{ width: 200, right: 'auto' }}>
          {list.length === 0 && <span className="b2 c-subtle" style={{ padding: 8 }}>더 추가할 사람이 없어요</span>}
          {list.map(o => <button key={o.value} className="opt" onClick={() => { onPick(o.value); setQ('') }}>{o.label}</button>)}
        </div>
      )}
    </span>
  )
}

export default function MailCompose({ mode }) {
  const isTpl = mode === 'template'
  const { state, update, toast } = useStore()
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
  const [showAllBcc, setShowAllBcc] = useState(false)
  const [view, setView] = useState('편집')
  const [vals, setVals] = useState({}) // 직접 입력 변수 값: 공통은 { 변수: 값 }, 사람마다 다르면 { 변수: { 지원자: 값 } }
  const [customs, setCustoms] = useState(() => customVarsOf(startTpl))
  const [making, setMaking] = useState(false)
  const [type, setType] = useState('전체')
  const [reserving, setReserving] = useState(false)
  const [pending, setPending] = useState(null)
  const [slash, setSlash] = useState(false)
  const bodyRef = useRef(), subjectRef = useRef(), target = useRef('body') // 변수를 넣을 곳: 마지막으로 누른 편집기
  const vars = useMemo(() => [...AUTO_VARS, ...customs], [customs])
  const people = to.map(id => state.applicants.find(a => a.id === id)).filter(Boolean)
  const toNames = people.map(a => a.name)

  const applyTpl = id => {
    const t = state.templates.find(x => x.id === id)
    setTplId(id); setSubject(t?.subject ?? ''); setBody(t?.body ?? ''); setCustoms(customVarsOf(t)); setPending(null)
    if (isTpl && !editTpl) setName(t ? `${t.name} (복사본)` : '')
  }
  const pickTpl = id => { if (body.trim() && body !== first?.body) setPending(id); else applyTpl(id) }

  const valueOf = (v, a) => AUTO_VARS.some(x => x.name === v.name) ? autoValue(v.name, a) : formatValue(v.type, v.per ? vals[v.name]?.[a?.id] : vals[v.name], state.members)
  const fillText = (text, a) => vars.reduce((t, v) => t.replaceAll(`{${v.name}}`, () => valueOf(v, a)), text)
  const render = (text, a) => text.split(/(\{[^{}\n]+\})/g).map((seg, k) => {
    const v = vars.find(x => seg === `{${x.name}}`)
    if (!v) return <span key={k}>{seg}</span>
    const value = valueOf(v, a)
    if (!value) return <span key={k} className={`var-chip ${v.per ? 'per' : ''}`}>채우기: {v.name}</span>
    return v.type === '링크' && /^https?:\/\//.test(value) ? <a key={k} className="mail-link" href={value} target="_blank" rel="noreferrer">{v.name}</a> : <span key={k}>{value}</span>
  })
  const used = v => usesVar(subject, v.name) || usesVar(body, v.name)
  const missing = customs.filter(v => used(v) && (v.per ? people.some(a => !valueOf(v, a)) : !valueOf(v)))
  const noSchedule = !isTpl && vars.some(v => SCHEDULE_VARS.includes(v.name) && used(v) && people.some(a => !valueOf(v, a)))
  useEffect(() => { if (noSchedule) toast(NEED_SCHEDULE) }, [noSchedule, toast])
  const insert = v => {
    if (!isTpl && SCHEDULE_VARS.includes(v.name) && people.some(a => !valueOf(v, a))) return toast(NEED_SCHEDULE)
    ;(target.current === 'subject' ? subjectRef : bodyRef).current?.insertVar(v)
  }

  const saveTemplate = () => {
    const tname = isTpl ? name.trim() : `${subject.trim() || '제목 없음'} 템플릿`
    update(s => {
      if (editTpl) Object.assign(s.templates.find(t => t.id === editTpl.id), { name: tname, subject, body, vars: customs, updatedAt: dayKey(new Date()) })
      else s.templates.unshift({ id: 'tp' + Date.now(), name: tname, subject, body, vars: customs, updatedAt: dayKey(new Date()) })
    })
    toast(isTpl ? '템플릿을 저장했어요' : '쓴 메일을 템플릿으로 저장했어요')
    if (isTpl) nav('/mail/templates')
  }
  const send = at => { // at 이 있으면 예약
    const mails = people.map(a => ({ name: a.name, subject: fillText(subject, a), body: fillText(body, a) }))
    update(s => { s.sent.unshift({ id: 's' + Date.now(), subject: mails[0].subject, to: toNames, status: at ? '예약' : '발송', at: at ? at.replace('T', ' ') : nowText(), body: mails[0].body, mails }) })
    toast(at ? `${to.length}명에게 ${Number(at.slice(5, 7))}월 ${Number(at.slice(8, 10))}일 ${hm(at)}에 보내도록 예약했어요` : `${to.length}명에게 메일을 보냈어요`); nav('/mail/sent')
  }
  const ready = to.length > 0 && subject.trim() && body.trim() && !missing.length && !noSchedule
  const viewing = people.find(a => a.id === view) // 미리보기 중인 받는사람. 받는사람에서 빠지면 편집으로 돌아온다
  const shown = customs.filter(v => type === '전체' || v.type === type)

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
            <>
              <div className="editor-row"><span className="label">받는사람</span>
                <div className="row gap-6 fill" style={{ flexWrap: 'wrap' }}>
                  {to.map(id => <Chip key={id} onRemove={() => setTo(t => t.filter(x => x !== id))}>{state.applicants.find(a => a.id === id)?.name}</Chip>)}
                  {to.length > 0 && <span className="vsep" />}
                  <AddPicker label="지원자 추가" options={state.applicants.filter(a => !to.includes(a.id)).map(a => ({ value: a.id, label: a.name }))} onPick={id => setTo(t => [...t, id])} />
                </div></div>
              <div className="editor-row"><span className="label">숨은참조</span>
                <div className="row gap-6 fill" style={{ flexWrap: 'wrap' }}>
                  {(showAllBcc ? bcc : bcc.slice(0, 3)).map(id => <Chip key={id} onRemove={() => setBcc(b => b.filter(x => x !== id))}>{state.members.find(m => m.id === id)?.name}</Chip>)}
                  {!showAllBcc && bcc.length > 3 && <button className="b2 c-subtle" onClick={() => setShowAllBcc(true)}>외 {bcc.length - 3}명</button>}
                  <AddPicker label="멤버 추가" options={state.members.filter(m => !bcc.includes(m.id)).map(m => ({ value: m.id, label: m.name }))} onPick={id => setBcc(b => [...b, id])} />
                </div></div>
            </>
          )}
          <div className="editor-row">{viewing ? <span className="h6 fill" style={{ lineHeight: '36px' }}>{render(subject, viewing)}</span>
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
              : <div className="editor-body" style={{ whiteSpace: 'pre-wrap' }}>{render(body, viewing)}</div>}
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
          {isTpl ? <VarPanel customs={customs} onInsert={insert} onAdd={v => setCustoms(c => [...c, v])} />
            : making ? <VarCreate vars={vars} onBack={() => setMaking(false)} onAdd={v => { setCustoms(c => [...c, v]); setMaking(false); setType('전체') }} />
            : (
              <>
                <div className="row"><span className="h7 fill">변수 채우기</span><Button size="xs" onClick={() => setMaking(true)}>변수 만들기</Button></div>
                <div className="row gap-4" style={{ flexWrap: 'wrap' }}>
                  {['전체', ...VAR_TYPES].map(t => <button key={t} className="btn xs" aria-pressed={type === t} style={{ background: type === t ? 'var(--grey-op-100)' : undefined, fontWeight: type === t ? 600 : 400 }} onClick={() => setType(t)}>{t} ({customs.filter(v => t === '전체' || v.type === t).length})</button>)}
                </div>
                {shown.map(v => (
                  <div key={v.name} className="field"><span className="b2 m">{v.name}{missing.includes(v) && <span className="cap c-red" style={{ marginLeft: 6 }}>아직 비어 있어요</span>}</span>
                    {!v.per ? <VarInput v={v} label={v.name} members={state.members} value={vals[v.name]} onChange={x => setVals(o => ({ ...o, [v.name]: x }))} /> : (
                      <div className="q-box">
                        {people.map(a => <div key={a.id} className="field" style={{ gap: 6 }}><span className="cap m c-muted">{a.name}</span>
                          <VarInput v={v} label={`${v.name} · ${a.name}`} members={state.members} value={vals[v.name]?.[a.id]} onChange={x => setVals(o => ({ ...o, [v.name]: { ...o[v.name], [a.id]: x } }))} /></div>)}
                        {!people.length && <span className="b2 c-subtle">받는사람을 추가하면 채울 수 있어요</span>}
                      </div>
                    )}
                  </div>
                ))}
                {!shown.length && <span className="b2 c-subtle">채울 변수가 없어요</span>}
              </>
            )}
        </section>
      </div>
      {reserving && <ReserveModal count={to.length} onClose={() => setReserving(false)} onReserve={send} />}
    </div>
  )
}
