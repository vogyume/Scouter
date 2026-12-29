// 면접 일시는 'YYYY-MM-DDTHH:mm'(현지 시각) 문자열로 저장한다
export const DOW = ['일', '월', '화', '수', '목', '금', '토']
const pad = n => String(n).padStart(2, '0')
export const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const toISO = d => `${dayKey(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`
export const todayKey = () => dayKey(new Date())
export const nowISO = () => toISO(new Date())
export const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
export const weekStart = d => addDays(d, -d.getDay())
export const addMins = (iso, m) => {
  const d = new Date(iso)
  d.setMinutes(d.getMinutes() + m)
  return toISO(d)
}
export const hm = iso => iso.slice(11, 16)
export const shortAt = iso => `${iso.slice(5, 7)}/${iso.slice(8, 10)} ${hm(iso)}` // 12/10 14:00
export const fullDate = iso => `${iso.slice(0, 4)}. ${iso.slice(5, 7)}. ${iso.slice(8, 10)}.` // 2027. 01. 08.
export const fullAt = iso => `${fullDate(iso)} ${hm(iso)}`
export const koDay = d => `${d.getMonth() + 1}월 ${d.getDate()}일`
export const koRange = (iso, mins) => {
  const d = new Date(iso)
  return `${koDay(d)} (${DOW[d.getDay()]}) ${hm(iso)} ~ ${hm(addMins(iso, mins))} (${mins}분)`
}
export const koHour = h => `${h < 12 ? '오전' : '오후'} ${h > 12 ? h - 12 : h}시`
export const monthDay = iso => `${Number(iso.slice(5, 7))}월 ${Number(iso.slice(8, 10))}일` // 1월 3일
export const clock = () =>
  new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }) // 14:06
export const savedLabel = d => `${koDay(d)}(${DOW[d.getDay()]}) ${hm(toISO(d))}` // 12월 8일(화) 21:10
export const startOfDay = d => new Date(d.getFullYear(), d.getMonth(), d.getDate())
