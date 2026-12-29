import { fullAt, fullDate } from './date.js'

// 시스템이 채우는 변수. per: 지원자마다 값이 다름
export const AUTO_VARS = [
  { name: '파트명', type: '텍스트', per: false },
  { name: '지원자', type: '사람', per: true },
  { name: '면접 일시', type: '날짜', per: true },
  { name: '면접 장소', type: '장소', per: true },
]
export const VAR_TYPES = ['사람', '날짜', '시간', '링크', '텍스트']
export const DEFAULT_CUSTOM = [{ name: '리쿠르팅 매니저', type: '사람', per: false }]
export const SCHEDULE_VARS = ['면접 일시', '면접 장소']

export const usesVar = (text, name) => text.includes(`{${name}}`)

// 변수 정보가 없는 템플릿은 본문에서 찾아 텍스트 변수로 만든다
export function customVarsOf(tpl) {
  if (!tpl) return DEFAULT_CUSTOM
  const list = tpl.vars ? [...tpl.vars] : [...DEFAULT_CUSTOM]
  for (const [, name] of `${tpl.subject}\n${tpl.body}`.matchAll(/\{([^{}\n]+)\}/g))
    if (![...AUTO_VARS, ...list].some(v => v.name === name)) list.push({ name, type: '텍스트', per: false })
  return list
}

export function autoValue(name, applicant) {
  if (!applicant) return ''
  return (
    {
      파트명: applicant.part,
      지원자: applicant.name,
      '면접 일시': applicant.interviewAt ? fullAt(applicant.interviewAt) : '',
      '면접 장소': applicant.interviewPlace ?? '',
    }[name] ?? ''
  )
}
export function formatValue(type, raw, members) {
  if (!raw?.length) return ''
  if (type === '사람')
    return raw
      .map(id => members.find(m => m.id === id)?.name)
      .filter(Boolean)
      .join(', ')
  return type === '날짜' ? fullDate(raw) : raw.trim()
}

// vals: 공통은 { 변수: 값 }, 지원자마다 다르면 { 변수: { 지원자: 값 } }
export const varValue = (v, applicant, vals, members) =>
  AUTO_VARS.some(x => x.name === v.name)
    ? autoValue(v.name, applicant)
    : formatValue(v.type, v.per ? vals[v.name]?.[applicant?.id] : vals[v.name], members)
export const fillText = (text, vars, valueOf) =>
  vars.reduce((result, variable) => result.replaceAll(`{${variable.name}}`, () => valueOf(variable)), text)
