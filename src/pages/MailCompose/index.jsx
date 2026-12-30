import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { X } from 'lucide-react'
import { useLoading } from '../../store/useLoading.js'
import { useStore } from '../../store/useStore.js'
import PageTitle from '../../components/PageTitle.jsx'
import { BackLink, Button } from '../../components/ui/index.js'
import MailEditor from '../../components/MailEditor.jsx'
import VarPanel from '../../components/VarPanel.jsx'
import { hm, monthDay } from '../../lib/date.js'
import { memberName } from '../../lib/members.js'
import MailComposeSkeleton from './MailComposeSkeleton.jsx'
import MailText from './MailText.jsx'
import Recipients from './Recipients.jsx'
import ReserveModal from './ReserveModal.jsx'
import TemplateSelect from './TemplateSelect.jsx'
import Toolbar from './Toolbar.jsx'
import VarChips from './VarChips.jsx'
import VarFill from './VarFill.jsx'
import { useMailDraft } from './useMailDraft.js'

const NEED_SCHEDULE = '면접 일정 및 장소를 먼저 등록해 주세요.'

function MailCompose({ isTemplate }) {
  const { state, session, toast } = useStore()
  const navigate = useNavigate()
  const mail = useMailDraft(isTemplate)
  const { subject, body, to, people, vars, customs, missing, scheduleMissing, ready, valueOf } = mail
  const [view, setView] = useState('편집')
  const [slashOpen, setSlashOpen] = useState(false)
  const [reserving, setReserving] = useState(false)
  const bodyRef = useRef()
  const subjectRef = useRef()
  const targetRef = useRef('body') // 변수를 넣을 편집기 (마지막으로 누른 곳)
  const viewing = people.find(a => a.id === view) // 미리보기 중인 사람이 받는사람에서 빠지면 편집으로 돌아간다

  useEffect(() => {
    if (scheduleMissing) toast(NEED_SCHEDULE)
  }, [scheduleMissing, toast])

  const insert = variable => {
    if (mail.lacksSchedule(variable)) return toast(NEED_SCHEDULE)
    const editorRef = targetRef.current === 'subject' ? subjectRef : bodyRef
    editorRef.current?.insertVar(variable)
  }
  const saveTemplate = () => {
    mail.saveTemplate()
    toast(isTemplate ? '템플릿을 저장했어요' : '쓴 메일을 템플릿으로 저장했어요')
    if (isTemplate) navigate('/mail/templates')
  }
  // at이 있으면 예약
  const send = at => {
    mail.send(at)
    const result = at ? `${monthDay(at)} ${hm(at)}에 보내도록 예약했어요` : '메일을 보냈어요'
    toast(`${to.length}명에게 ${result}`)
    navigate('/mail/sent')
  }

  return (
    <div className="page mail-page">
      <div className="page-header flush gap-8">
        <PageTitle hidden title={isTemplate ? '템플릿 작성' : '메일 작성'} />
        <BackLink to={isTemplate ? '/mail/templates' : '/mail/sent'}>
          {isTemplate ? '템플릿 목록' : '발송 목록'}
        </BackLink>
        <span className="spacer" />
        {isTemplate ? (
          <Button size="md" variant="primary" disabled={!mail.name.trim() || !subject.trim()} onClick={saveTemplate}>
            템플릿 저장
          </Button>
        ) : (
          <>
            {(scheduleMissing || missing.length > 0) && (
              <span className="mail-warn">
                {scheduleMissing ? NEED_SCHEDULE : '발송하려면 아직 작성되지 않은 변수를 모두 채워주세요.'}
              </span>
            )}
            <Button size="md" onClick={saveTemplate} disabled={!subject.trim()}>
              템플릿으로 저장
            </Button>
            <Button
              size="md"
              onClick={() => toast(`${memberName(state.members, session.me)}(나)에게 테스트 메일을 보냈어요`)}
              disabled={!ready}
            >
              테스트 발송
            </Button>
            <Button size="md" disabled={!ready} onClick={() => setReserving(true)}>
              예약 발송
            </Button>
            <Button size="md" variant="primary" disabled={!ready} onClick={() => send()}>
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
                value={mail.templateId}
                templates={mail.templates}
                isTemplate={isTemplate}
                onChange={mail.pickTemplate}
              />
            </div>
          </div>
          {mail.pending && (
            <div className="row gap-8 b2 mail-notice">
              <span className="fill">쓰던 내용을 고른 템플릿으로 바꿀까요?</span>
              <Button size="sm" variant="primary" onClick={mail.confirmTemplate}>
                바꾸기
              </Button>
              <Button size="sm" variant="transparent" onClick={mail.cancelTemplate}>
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
                value={mail.name}
                onChange={e => mail.setName(e.target.value)}
              />
            </div>
          ) : (
            <Recipients to={to} onTo={mail.setTo} bcc={mail.bcc} onBcc={mail.setBcc} />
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
                onChange={mail.setSubject}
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
                onChange={mail.setBody}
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
            <VarPanel customs={customs} onInsert={insert} onAdd={mail.addVar} />
          ) : (
            <VarFill
              vars={vars}
              customs={customs}
              missing={missing}
              people={people}
              members={state.members}
              values={mail.values}
              onChange={mail.setValue}
              onAdd={mail.addVar}
            />
          )}
        </section>
      </div>
      {reserving && <ReserveModal count={to.length} onClose={() => setReserving(false)} onReserve={send} />}
    </div>
  )
}

// mode: send(메일 작성) | template(템플릿 작성)
export default function MailComposePage({ mode }) {
  const [searchParams] = useSearchParams()
  const loading = useLoading()
  const isTemplate = mode === 'template'
  if (!loading) return <MailCompose isTemplate={isTemplate} />
  return <MailComposeSkeleton isTemplate={isTemplate} filled={searchParams.has(isTemplate ? 'id' : 'tpl')} />
}
