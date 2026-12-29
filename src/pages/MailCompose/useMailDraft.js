import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getDefaultRecipients } from '../../api/mails.js'
import { AUTO_VARS, SCHEDULE_VARS, customVarsOf, fillText, usesVar, varValue } from '../../lib/mailVars.js'
import { useStore } from '../../store/useStore.js'

// 작성 중인 메일(템플릿)의 상태와 계산. 주소의 id는 수정할 템플릿, tpl은 불러올 템플릿, to는 받는 사람
export function useMailDraft(isTemplate) {
  const { state, api } = useStore()
  const [searchParams] = useSearchParams()
  const findTemplate = id => state.templates.find(t => t.id === id)

  const editing = findTemplate(searchParams.get('id'))
  const initial = editing || (isTemplate ? null : findTemplate(searchParams.get('tpl')))
  const [templateId, setTemplateId] = useState(initial?.id ?? '')
  const template = findTemplate(templateId)
  const [pendingId, setPendingId] = useState(null) // 쓰던 내용을 바꿀지 확인 중인 템플릿

  const [name, setName] = useState(editing ? editing.name : template && isTemplate ? `${template.name} (복사본)` : '')
  const [subject, setSubject] = useState(template?.subject ?? '')
  const [body, setBody] = useState(template?.body ?? '')
  const [to, setTo] = useState(() =>
    (searchParams.get('to')?.split(',') ?? getDefaultRecipients().to).filter(id =>
      state.applicants.some(a => a.id === id),
    ),
  )
  const [bcc, setBcc] = useState(() => getDefaultRecipients().bcc)
  const people = to.map(id => state.applicants.find(a => a.id === id)).filter(Boolean)

  const [customs, setCustoms] = useState(() => customVarsOf(initial))
  const [values, setValues] = useState({}) // 공통은 { 변수: 값 }, 지원자마다 다르면 { 변수: { 지원자: 값 } }
  const vars = useMemo(() => [...AUTO_VARS, ...customs], [customs])
  const valueOf = (variable, applicant) => varValue(variable, applicant, values, state.members)
  const isUsed = v => usesVar(subject, v.name) || usesVar(body, v.name)
  const isEmpty = v => (v.per ? people.some(a => !valueOf(v, a)) : !valueOf(v))
  // 면접 일정이 없어 채울 수 없는 변수
  const lacksSchedule = v => !isTemplate && SCHEDULE_VARS.includes(v.name) && isEmpty(v)
  const missing = customs.filter(v => isUsed(v) && isEmpty(v))
  const scheduleMissing = vars.some(v => isUsed(v) && lacksSchedule(v))
  const ready = to.length > 0 && subject.trim() && body.trim() && !missing.length && !scheduleMissing

  const applyTemplate = id => {
    const next = findTemplate(id)
    setTemplateId(id)
    setSubject(next?.subject ?? '')
    setBody(next?.body ?? '')
    setCustoms(customVarsOf(next))
    setPendingId(null)
    if (isTemplate && !editing) setName(next ? `${next.name} (복사본)` : '')
  }
  const pickTemplate = id => {
    if (body.trim() && body !== template?.body) setPendingId(id)
    else applyTemplate(id)
  }

  const addVar = variable => setCustoms(prev => [...prev, variable])
  const setValue = (varName, value, applicantId) =>
    setValues(prev => ({ ...prev, [varName]: applicantId ? { ...prev[varName], [applicantId]: value } : value }))

  const saveTemplate = () => {
    const templateName = isTemplate ? name.trim() : `${subject.trim() || '제목 없음'} 템플릿`
    api.templates.save(editing?.id, { name: templateName, subject, body, vars: customs })
  }
  // at이 있으면 예약
  const send = at =>
    api.mails.send(
      people.map(a => ({
        name: a.name,
        subject: fillText(subject, vars, v => valueOf(v, a)),
        body: fillText(body, vars, v => valueOf(v, a)),
      })),
      at,
    )

  return {
    templates: state.templates.filter(t => t.id !== editing?.id),
    templateId,
    pickTemplate,
    pending: pendingId != null,
    confirmTemplate: () => applyTemplate(pendingId),
    cancelTemplate: () => setPendingId(null),
    name,
    setName,
    subject,
    setSubject,
    body,
    setBody,
    to,
    setTo,
    bcc,
    setBcc,
    people,
    vars,
    customs,
    addVar,
    values,
    setValue,
    valueOf,
    lacksSchedule,
    missing,
    scheduleMissing,
    ready,
    saveTemplate,
    send,
  }
}
