import { fullAt, fullDate } from './date.js'

// 메일 변수. per: 사람마다 다르게 설정 (청록 칩), 아니면 공통 (보라 칩)
export const AUTO_VARS = [ // 시스템이 채우는 값이라 '변수 채우기'에는 나오지 않는다
  { name: '파트명', type: '텍스트', per: false },
  { name: '지원자', type: '사람', per: true },
  { name: '면접 일시', type: '날짜', per: true },
  { name: '면접 장소', type: '장소', per: true },
]
export const VAR_TYPES = ['사람', '날짜', '시간', '링크', '텍스트']
export const DEFAULT_CUSTOM = [{ name: '리쿠르팅 매니저', type: '사람', per: false }]
export const SCHEDULE_VARS = ['면접 일시', '면접 장소']

export const usesVar = (text, name) => text.includes(`{${name}}`)

// 템플릿의 직접 입력 변수. 변수 정보가 없던 예전 템플릿은 본문에서 찾아 텍스트 변수로 되살린다
export function customVarsOf(tpl) {
  if (!tpl) return DEFAULT_CUSTOM
  const list = tpl.vars ? [...tpl.vars] : [...DEFAULT_CUSTOM]
  for (const [, name] of `${tpl.subject}\n${tpl.body}`.matchAll(/\{([^{}\n]+)\}/g))
    if (![...AUTO_VARS, ...list].some(v => v.name === name)) list.push({ name, type: '텍스트', per: false })
  return list
}

export function autoValue(name, a) {
  if (!a) return ''
  return { 파트명: a.part, 지원자: a.name, '면접 일시': a.interviewAt ? fullAt(a.interviewAt) : '', '면접 장소': a.interviewPlace ?? '' }[name] ?? ''
}
export function formatValue(type, raw, members) {
  if (!raw?.length) return ''
  if (type === '사람') return raw.map(id => members.find(m => m.id === id)?.name).filter(Boolean).join(', ')
  return type === '날짜' ? fullDate(raw) : raw.trim()
}

// 한 지원자에게 들어갈 변수 값. vals는 공통이면 { 변수: 값 }, 사람마다 다르면 { 변수: { 지원자: 값 } }
export const varValue = (v, a, vals, members) => AUTO_VARS.some(x => x.name === v.name)
  ? autoValue(v.name, a)
  : formatValue(v.type, v.per ? vals[v.name]?.[a?.id] : vals[v.name], members)
export const fillText = (text, vars, valueOf) => vars.reduce((t, v) => t.replaceAll(`{${v.name}}`, () => valueOf(v)), text)
