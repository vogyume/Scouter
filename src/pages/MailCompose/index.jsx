import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { X } from 'lucide-react'
import { useStore } from '../../store.jsx'
import PageTitle from '../../components/PageTitle.jsx'
import { BackLink, Button } from '../../components/ui.jsx'
import MailEditor from '../../components/MailEditor.jsx'
import VarPanel from '../../components/VarPanel.jsx'
import { hm, monthDay } from '../../lib/date.js'
import { AUTO_VARS, SCHEDULE_VARS, customVarsOf, fillText, usesVar, varValue } from '../../lib/mailVars.js'
import MailText from './MailText.jsx'
import Recipients from './Recipients.jsx'
import ReserveModal from './ReserveModal.jsx'
import TemplateSelect from './TemplateSelect.jsx'
import Toolbar from './Toolbar.jsx'
import VarChips from './VarChips.jsx'
import VarFill from './VarFill.jsx'

const NEED_SCHEDULE = '면접 일정 및 장소를 먼저 등록해 주세요.'

// mode: send(메일 작성) | template(템플릿 작성)
export default function MailCompose({ mode }) {
  const isTemplate = mode === 'template'
  const { state, api, toast } = useStore()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const editing = state.templates.find(t => t.id === searchParams.get('id'))
  const initial = editing || (isTemplate ? null : state.templates.find(t => t.id === searchParams.get('tpl')))
  const [templateId, setTemplateId] = useState(initial?.id ?? '')
  const template = state.templates.find(t => t.id === templateId)
  const [name, setName] = useState(editing ? editing.name : template && isTemplate ? `${template.name} (복사본)` : '')
  const [subject, setSubject] = useState(template?.subject ?? '')
  const [body, setBody] = useState(template?.body ?? '')
  const [to, setTo] = useState(() =>
    (searchParams.get('to')?.split(',') ?? ['a1', 'a2']).filter(id => state.applicants.some(a => a.id === id)),
  )
  const [bcc, setBcc] = useState(['m2', 'm3', 'm4', 'm5', 'm6'])
  const [view, setView] = useState('편집')
  const [values, setValues] = useState({}) // 공통은 { 변수: 값 }, 지원자마다 다르면 { 변수: { 지원자: 값 } }
  const [customs, setCustoms] = useState(() => customVarsOf(initial))
  const [reserving, setReserving] = useState(false)
  const [pending, setPending] = useState(null)
  const [slashOpen, setSlashOpen] = useState(false)
  const bodyRef = useRef()
  const subjectRef = useRef()
  const targetRef = useRef('body') // 변수를 넣을 편집기 (마지막으로 누른 곳)
  const vars = useMemo(() => [...AUTO_VARS, ...customs], [customs])
  const people = to.map(id => state.applicants.find(a => a.id === id)).filter(Boolean)

  const applyTemplate = id => {
    const next = state.templates.find(t => t.id === id)
    setTemplateId(id)
    setSubject(next?.subject ?? '')
    setBody(next?.body ?? '')
    setCustoms(customVarsOf(next))
    setPending(null)
    if (isTemplate && !editing) setName(next ? `${next.name} (복사본)` : '')
  }
  const pickTemplate = id => {
    if (body.trim() && body !== template?.body) setPending(id)
    else applyTemplate(id)
  }

  const valueOf = (variable, applicant) => varValue(variable, applicant, values, state.members)
  const isUsed = v => usesVar(subject, v.name) || usesVar(body, v.name)
  const isEmpty = v => (v.per ? people.some(a => !valueOf(v, a)) : !valueOf(v))
  const missing = customs.filter(v => isUsed(v) && isEmpty(v))
  const scheduleMissing = !isTemplate && vars.some(v => SCHEDULE_VARS.includes(v.name) && isUsed(v) && isEmpty(v))
  useEffect(() => {
    if (scheduleMissing) toast(NEED_SCHEDULE)
  }, [scheduleMissing, toast])
  const insert = variable => {
    if (!isTemplate && SCHEDULE_VARS.includes(variable.name) && isEmpty(variable)) return toast(NEED_SCHEDULE)
    const editorRef = targetRef.current === 'subject' ? subjectRef : bodyRef
    editorRef.current?.insertVar(variable)
  }

  const addVar = variable => setCustoms(prev => [...prev, variable])
  const setValue = (varName, value, applicantId) =>
    setValues(prev => ({ ...prev, [varName]: applicantId ? { ...prev[varName], [applicantId]: value } : value }))

  const saveTemplate = () => {
    const templateName = isTemplate ? name.trim() : `${subject.trim() || '제목 없음'} 템플릿`
    api.templates.save(editing?.id, { name: templateName, subject, body, vars: customs })
    toast(isTemplate ? '템플릿을 저장했어요' : '쓴 메일을 템플릿으로 저장했어요')
    if (isTemplate) navigate('/mail/templates')
  }
  // at이 있으면 예약
  const send = at => {
    api.mails.send(
      people.map(a => ({
        name: a.name,
        subject: fillText(subject, vars, v => valueOf(v, a)),
        body: fillText(body, vars, v => valueOf(v, a)),
      })),
      at,
    )
    const result = at ? `${monthDay(at)} ${hm(at)}에 보내도록 예약했어요` : '메일을 보냈어요'
    toast(`${to.length}명에게 ${result}`)
    navigate('/mail/sent')
  }
  const ready = to.length > 0 && subject.trim() && body.trim() && !missing.length && !scheduleMissing
  const viewing = people.find(a => a.id === view) // 미리보기 중인 사람이 받는사람에서 빠지면 편집으로 돌아간다

  return (
    <div className="page mail-page">
      <div className="page-header flush gap-8">
        <PageTitle hidden title={isTemplate ? '템플릿 작성' : '메일 작성'} />
        <BackLink to={isTemplate ? '/mail/templates' : '/mail/sent'}>
          {isTemplate ? '템플릿 목록' : '발송 목록'}
        </BackLink>
        <span className="spacer" />
        {isTemplate ? (
          <Button variant="primary" disabled={!name.trim() || !subject.trim()} onClick={saveTemplate}>
            템플릿 저장
          </Button>
        ) : (
          <>
            {(scheduleMissing || missing.length > 0) && (
              <span className="mail-warn">
                {scheduleMissing ? NEED_SCHEDULE : '발송하려면 아직 작성되지 않은 변수를 모두 채워주세요.'}
              </span>
            )}
            <Button onClick={saveTemplate} disabled={!subject.trim()}>
              템플릿으로 저장
            </Button>
            <Button onClick={() => toast('멤버1(나)에게 테스트 메일을 보냈어요')} disabled={!ready}>
              테스트 발송
            </Button>
            <Button disabled={!ready} onClick={() => setReserving(true)}>
              예약 발송
            </Button>
            <Button variant="primary" disabled={!ready} onClick={() => send()}>
              발송하기
            </Button>
          </>
        )}
      </div>
      <div className="body-row stretch mail-row">
        <section className="panel fill col mail-editor">
          <div className="editor-row">
            <span className="label">{isTemplate ? '복사해서 시작' : '템플릿'}</span>
            <div className="fill">
              <TemplateSelect
                value={templateId}
                templates={state.templates.filter(t => t.id !== editing?.id)}
                isTemplate={isTemplate}
                onChange={pickTemplate}
              />
            </div>
          </div>
          {pending != null && (
            <div className="row gap-8 b2 mail-notice">
              <span className="fill">쓰던 내용을 고른 템플릿으로 바꿀까요?</span>
              <Button size="sm" variant="primary" onClick={() => applyTemplate(pending)}>
                바꾸기
              </Button>
              <Button size="sm" variant="transparent" onClick={() => setPending(null)}>
                그대로 두기
              </Button>
            </div>
          )}
          {isTemplate ? (
            <div className="editor-row">
              <span className="label">템플릿 이름</span>
              <input
                className="b2 m fill mail-name"
                aria-label="템플릿 이름"
                placeholder="템플릿 이름을 입력하세요"
                value={name}
                onChange={e => setName(e.target.value)}
              />
            </div>
          ) : (
            <Recipients to={to} onTo={setTo} bcc={bcc} onBcc={setBcc} />
          )}
          <div className="editor-row">
            {viewing ? (
              <span className="h6 fill mail-subject">
                <MailText text={subject} vars={vars} valueOf={v => valueOf(v, viewing)} />
              </span>
            ) : (
              <MailEditor
                single
                ref={subjectRef}
                label="메일 제목"
                value={subject}
                onChange={setSubject}
                vars={vars}
                placeholder="제목을 입력하세요"
                onFocus={() => {
                  targetRef.current = 'subject'
                }}
              />
            )}
          </div>
          {!isTemplate && (
            <div className="row gap-4 b2 mail-view">
              <span className="c-subtle mr-8">보기</span>
              {[{ id: '편집', name: '편집' }, ...people].map(p => {
                const on = (viewing?.id ?? '편집') === p.id
                return (
                  <button
                    key={p.id}
                    className={`btn xs pick ${on ? 'on' : ''}`}
                    aria-pressed={on}
                    onClick={() => {
                      setView(p.id)
                      setSlashOpen(false)
                    }}
                  >
                    {p.name}
                  </button>
                )
              })}
            </div>
          )}
          <div className="fill col">
            {!viewing ? (
              <MailEditor
                ref={bodyRef}
                label="메일 본문"
                onFocus={() => {
                  targetRef.current = 'body'
                }}
                value={body}
                onChange={setBody}
                vars={vars}
                placeholder="본문을 입력하세요"
                onSlash={() => setSlashOpen(true)}
              />
            ) : (
              <div className="editor-body">
                <MailText text={body} vars={vars} valueOf={v => valueOf(v, viewing)} />
              </div>
            )}
          </div>
          {slashOpen && (
            <div className="row gap-6 wrap py-8">
              <span className="b2 c-subtle">넣을 변수를 고르세요</span>
              <VarChips
                vars={vars}
                onPick={variable => {
                  targetRef.current = 'body'
                  insert(variable)
                  setSlashOpen(false)
                }}
              />
              <button className="text-link" onClick={() => setSlashOpen(false)}>
                <X size={12} />
                닫기
              </button>
            </div>
          )}
          {!isTemplate && !viewing && !slashOpen && (
            <div className="row gap-6 wrap py-8">
              <span className="b2 c-muted mr-4">변수 넣기</span>
              <VarChips vars={vars} onPick={insert} />
            </div>
          )}
          <Toolbar />
          <span className="cap c-subtle pt-8">클릭 또는 드래그로 파일 첨부</span>
        </section>

        <section className="panel side-panel gap-16">
          {isTemplate ? (
            <VarPanel customs={customs} onInsert={insert} onAdd={addVar} />
          ) : (
            <VarFill
              vars={vars}
              customs={customs}
              missing={missing}
              people={people}
              members={state.members}
              values={values}
              onChange={setValue}
              onAdd={addVar}
            />
          )}
        </section>
      </div>
      {reserving && <ReserveModal count={to.length} onClose={() => setReserving(false)} onReserve={send} />}
    </div>
  )
}
