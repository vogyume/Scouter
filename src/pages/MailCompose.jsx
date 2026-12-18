import { useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Plus, X, ChevronDown } from 'lucide-react'
import { useStore } from '../store.jsx'
import { BackLink, Button, Chip, Select, useClickOutside } from '../components/ui.jsx'
import MailEditor from '../components/MailEditor.jsx'

const BASE_VARS = ['지원자', '파트명', '리쿠르팅 매니저']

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
  const [tplId, setTplId] = useState(startTpl?.id ?? (isTpl ? '' : state.templates[0].id))
  const first = state.templates.find(t => t.id === tplId)
  const [name, setName] = useState(editTpl ? editTpl.name : first && isTpl ? `${first.name} (복사본)` : '')
  const [subject, setSubject] = useState(first?.subject ?? '')
  const [body, setBody] = useState(first?.body ?? '')
  const [to, setTo] = useState(() => (sp.get('to')?.split(',') ?? ['a1', 'a2']).filter(id => state.applicants.some(a => a.id === id)))
  const [bcc, setBcc] = useState(['m2', 'm3', 'm4', 'm5', 'm6'])
  const [showAllBcc, setShowAllBcc] = useState(false)
  const [view, setView] = useState('편집')
  const [vals, setVals] = useState({ 파트명: ['Product Design'], '리쿠르팅 매니저': [] })
  const [customVars, setCustomVars] = useState([])
  const [newVar, setNewVar] = useState(null)
  const [pending, setPending] = useState(null)
  const [slash, setSlash] = useState(false)
  const editor = useRef()
  const vars = useMemo(() => [...BASE_VARS, ...customVars], [customVars])
  const toNames = to.map(id => state.applicants.find(a => a.id === id)?.name)

  const applyTpl = id => {
    const t = state.templates.find(x => x.id === id)
    setTplId(id); setSubject(t?.subject ?? ''); setBody(t?.body ?? ''); setPending(null)
    if (isTpl && !editTpl) setName(t ? `${t.name} (복사본)` : '')
  }
  const pickTpl = id => { if (body.trim() && body !== first?.body) setPending(id); else applyTpl(id) }

  const valueOf = (v, i) => v === '지원자' ? toNames[i] : v === '리쿠르팅 매니저' ? (vals[v]?.map(m => state.members.find(x => x.id === m)?.name).join(', ') || '') : (vals[v] || []).join(', ')
  const render = (text, i) => text.split(/(\{[^{}\n]+\})/g).map((seg, k) => {
    const m = seg.match(/^\{(.+)\}$/)
    if (m && vars.includes(m[1])) { const v = valueOf(m[1], i); return <span key={k} className={v ? 'm' : 'var-chip'} style={v ? { color: 'var(--violet-600)' } : undefined}>{v || m[1]}</span> }
    return <span key={k}>{seg}</span>
  })

  const saveTemplate = () => {
    const tname = isTpl ? name.trim() : `${subject.trim() || '제목 없음'} 템플릿`
    update(s => {
      if (editTpl) Object.assign(s.templates.find(t => t.id === editTpl.id), { name: tname, subject, body, updatedAt: '2026-12-18' })
      else s.templates.unshift({ id: 'tp' + Date.now(), name: tname, subject, body, updatedAt: '2026-12-18' })
    })
    toast(isTpl ? '템플릿을 저장했어요' : '쓴 메일을 템플릿으로 저장했어요')
    if (isTpl) nav('/mail/templates')
  }
  const send = () => {
    update(s => { s.sent.unshift({ id: 's' + Date.now(), subject, to: toNames, status: '발송', at: '2026-12-18 ' + new Date().toTimeString().slice(0, 5), body }) })
    toast(`${to.length}명에게 메일을 보냈어요`); nav('/mail/sent')
  }
  const missing = vars.filter(v => body.includes(`{${v}}`) && v !== '지원자' && !(vals[v]?.length))

  const varChips = (
    <div className="row gap-6" style={{ flexWrap: 'wrap' }}>
      <span className="b2 c-muted" style={{ marginRight: 4 }}>변수 넣기</span>
      {vars.map(v => <button key={v} className="var-chip" onMouseDown={e => e.preventDefault()} onClick={() => editor.current.insertVar(v)}>{v}</button>)}
      <span className="vsep" />
      {newVar != null
        ? <input className="input" autoFocus style={{ width: 140, height: 26 }} placeholder="변수 이름 입력 후 Enter" value={newVar} onChange={e => setNewVar(e.target.value)} onBlur={() => setNewVar(null)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing && newVar.trim() && !vars.includes(newVar.trim())) { setCustomVars(c => [...c, newVar.trim()]); setNewVar(null) } }} />
        : <button className="text-link" style={{ color: 'var(--violet-600)' }} onClick={() => setNewVar('')}><Plus size={12} />변수 만들기</button>}
    </div>
  )

  return (
    <div className="page">
      <div className="page-header" style={{ paddingRight: 0, gap: 8 }}>
        <BackLink to={isTpl ? '/mail/templates' : '/mail/sent'}>{isTpl ? '템플릿 목록' : '발송 목록'}</BackLink>
        <span className="spacer" />
        {isTpl
          ? <Button variant="primary" disabled={!name.trim() || !subject.trim()} onClick={saveTemplate}>템플릿 저장</Button>
          : <>
              <Button onClick={saveTemplate} disabled={!subject.trim()}>템플릿으로 저장</Button>
              <Button onClick={() => toast('멤버1(나)에게 테스트 메일을 보냈어요')} disabled={!subject.trim()}>테스트 발송</Button>
              <Button variant="primary" disabled={!to.length || !subject.trim() || !body.trim() || missing.length > 0} onClick={send}>발송하기</Button>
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
          <div className="editor-row"><input className="h6 fill" style={{ border: 0, outline: 'none', height: 36 }} placeholder="제목을 입력하세요" value={subject} onChange={e => setSubject(e.target.value)} /></div>
          {!isTpl && (
            <div className="row gap-4 b2" style={{ padding: '10px 0', borderBottom: '1px solid var(--line)' }}>
              <span className="c-subtle" style={{ marginRight: 8 }}>보기</span>
              {['편집', ...toNames].map(v => <button key={v} className="btn xs" style={{ background: view === v ? 'var(--grey-op-100)' : undefined, fontWeight: view === v ? 600 : 400 }} onClick={() => setView(v)}>{v}</button>)}
            </div>
          )}
          <div className="fill col">
            {view === '편집' || isTpl
              ? <MailEditor ref={editor} value={body} onChange={setBody} vars={vars} placeholder="본문을 입력하세요" onSlash={() => setSlash(true)} />
              : <div className="editor-body" style={{ whiteSpace: 'pre-wrap' }}>{render(body, toNames.indexOf(view))}</div>}
          </div>
          {slash && (
            <div className="row gap-6" style={{ padding: '8px 0', flexWrap: 'wrap' }}>
              <span className="b2 c-subtle">넣을 변수를 고르세요</span>
              {vars.map(v => <button key={v} className="var-chip" onMouseDown={e => e.preventDefault()} onClick={() => { editor.current.insertVar(v); setSlash(false) }}>{v}</button>)}
              <button className="text-link" onClick={() => setSlash(false)}><X size={12} />닫기</button>
            </div>
          )}
          {isTpl && <div style={{ paddingTop: 8 }}>{varChips}</div>}
          <div className="toolbar">
            <span className="row gap-2">15px<ChevronDown size={14} /></span><b>B</b><i>I</i><u>U</u><s>S</s><span>정렬</span><span>이미지</span>
            <span className="spacer" /><span className="c-subtle">/ 입력하여 변수 넣기</span>
          </div>
          <span className="cap c-subtle" style={{ paddingTop: 8 }}>클릭 또는 드래그로 파일 첨부</span>
        </section>

        {!isTpl && (
          <section className="panel col gap-16 side-panel">
            <div className="row"><span className="h7 fill">변수</span>
              {newVar != null
                ? <input className="input" autoFocus style={{ width: 160, height: 28 }} placeholder="변수 이름 입력 후 Enter" value={newVar} onChange={e => setNewVar(e.target.value)} onBlur={() => setNewVar(null)}
                    onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing && newVar.trim() && !vars.includes(newVar.trim())) { setCustomVars(c => [...c, newVar.trim()]); setNewVar(null) } }} />
                : <Button size="xs" onClick={() => setNewVar('')}>변수 만들기</Button>}
            </div>
            <div className="field"><span className="b2 m">지원자 ({to.length})</span>
              <div className="chip-input">{to.map(id => <Chip key={id} onRemove={() => setTo(t => t.filter(x => x !== id))}>{state.applicants.find(a => a.id === id)?.name}</Chip>)}{!to.length && <span className="b2 c-disabled" style={{ padding: '0 4px' }}>받는사람을 추가하면 채워져요</span>}</div></div>
            {vars.filter(v => v !== '지원자').map(v => {
              const isMember = v === '리쿠르팅 매니저'
              const list = vals[v] || []
              return (
                <div key={v} className="field"><span className="b2 m">{v} ({list.length}){missing.includes(v) && <span className="cap c-red" style={{ marginLeft: 6 }}>본문에 쓰였는데 비어 있어요</span>}</span>
                  <div className="chip-input">
                    {list.map((x, i) => <Chip key={i} onRemove={() => setVals(o => ({ ...o, [v]: list.filter((_, k) => k !== i) }))}>{isMember ? state.members.find(m => m.id === x)?.name : x}</Chip>)}
                    {isMember
                      ? <AddPicker label={list.length ? '추가' : '멤버를 선택해주세요'} options={state.members.filter(m => !list.includes(m.id)).map(m => ({ value: m.id, label: m.name }))} onPick={id => setVals(o => ({ ...o, [v]: [...list, id] }))} />
                      : <input placeholder={list.length ? '' : '값을 입력하고 Enter'} onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.currentTarget.value.trim()) { const val = e.currentTarget.value.trim(); setVals(o => ({ ...o, [v]: [...list, val] })); e.currentTarget.value = '' } }} />}
                  </div>
                </div>
              )
            })}
          </section>
        )}
      </div>
    </div>
  )
}
