import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CalendarCheck, ChevronLeft, ChevronRight, MapPin, Plus } from 'lucide-react'
import { useStore } from '../store.jsx'
import { INTERVIEW_MINS, PART_COLORS } from '../data/mock.js'
import { DOW, addDays, dayKey, hm, koDay, koHour, koRange, weekStart } from '../lib/date.js'
import { Button, Segmented } from '../components/ui.jsx'

const FROM = 8, TO = 23, HOUR = 64 // 오전 8시 ~ 오후 11시
const colorOf = part => PART_COLORS[part] ?? 'var(--grey-500)'

export function CalNav({ title, onMove }) {
  return (
    <div className="row gap-12">
      <button className="cal-nav" aria-label="이전" onClick={() => onMove(-1)}><ChevronLeft size={16} /></button>
      <span className="h6" aria-live="polite">{title}</span>
      <button className="cal-nav" aria-label="다음" onClick={() => onMove(1)}><ChevronRight size={16} /></button>
    </div>
  )
}

function EventInfo({ ev, day, up, hint }) {
  return (
    <span className={`cal-pop ${day >= 4 ? 'right' : ''} ${up ? 'up' : ''}`}>
      <span><b className="h7">{ev.name}</b> <span className="b2 c-subtle">{ev.part} 파트</span></span>
      <span className="row gap-8 b2"><CalendarCheck size={16} color="var(--text-subtle)" />{koRange(ev.at, INTERVIEW_MINS)}</span>
      <span className="row gap-8 b2"><MapPin size={16} color="var(--text-subtle)" />{ev.place || '장소 미정'}</span>
      {hint && <span className="b2 m c-violet">{hint}</span>}
    </span>
  )
}

// 같은 시간대 일정은 칸을 나눠 나란히 놓는다
function withLanes(list) {
  const out = []
  let group = [], end = 0
  const flush = () => { const n = Math.max(0, ...group.map(g => g.lane + 1)); group.forEach(g => out.push({ ...g, lanes: n })); group = [] }
  for (const ev of [...list].sort((a, b) => a.at.localeCompare(b.at))) {
    const s = Number(ev.at.slice(11, 13)) * 60 + Number(ev.at.slice(14, 16))
    if (s >= end) { flush(); end = 0 }
    let lane = 0
    while (group.some(g => g.lane === lane && g.s + INTERVIEW_MINS > s)) lane++
    group.push({ ...ev, s, lane }); end = Math.max(end, s + INTERVIEW_MINS)
  }
  flush()
  return out
}

// 주별 시간표. onPick 이 있으면 빈칸을 눌러 시간을 고를 수 있다
export function WeekGrid({ start, events, hopes = [], hopeOnly, onPick, onEvent }) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i))
  const today = dayKey(new Date())
  const top = mins => (mins / 60 - FROM) * HOUR
  return (
    <div className="week-scroll">
      <div className="week">
        <div className="week-head"><span />{days.map(d => <span key={d} className={dayKey(d) === today ? 'c-violet' : ''}>{d.getMonth() + 1}.{d.getDate()} ({DOW[d.getDay()]})</span>)}</div>
        <div className="week-body" style={{ height: (TO - FROM) * HOUR }}>
          <div className="week-hours">{Array.from({ length: TO - FROM }, (_, i) => <span key={i} style={{ top: i * HOUR }}>{koHour(FROM + i)}</span>)}</div>
          {days.map((d, di) => {
            const key = dayKey(d)
            return (
              <div key={key} className={`week-day ${key === today ? 'today' : ''}`}>
                {hopes.filter(h => h.startsWith(key)).map(h => (
                  <span key={h} className="week-hope" style={{ top: top(Number(h.slice(11, 13)) * 60 + Number(h.slice(14, 16))), height: INTERVIEW_MINS / 60 * HOUR }} />
                ))}
                {onPick && Array.from({ length: (TO - FROM) * 2 - 1 }, (_, i) => {
                  const at = `${key}T${String(FROM + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`
                  return <button key={at} className="week-cell" disabled={hopeOnly && !hopes.includes(at)} style={{ top: i * HOUR / 2, height: HOUR / 2 }}
                    aria-label={`${koDay(d)} (${DOW[d.getDay()]}) ${hm(at)}`} onClick={() => onPick(at)} />
                })}
                {withLanes(events.filter(e => e.at.startsWith(key))).map(ev => (
                  <button key={ev.id} className={`week-ev ${ev.muted ? 'muted' : ''}`} onClick={() => onEvent?.(ev)}
                    style={{ '--ev': ev.color ?? colorOf(ev.part), top: top(ev.s) + 1, height: INTERVIEW_MINS / 60 * HOUR - 2, left: `calc(${ev.lane / ev.lanes * 100}% + 1px)`, width: `calc(${100 / ev.lanes}% - 3px)` }}>
                    <span className="week-ev-name">{ev.name}</span>
                    <EventInfo ev={ev} day={di} up={ev.s >= 19 * 60} hint={ev.hint} />
                  </button>
                ))}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function MonthGrid({ month, events }) {
  const first = weekStart(month)
  const last = new Date(month.getFullYear(), month.getMonth() + 1, 0)
  const weeks = Math.ceil((month.getDay() + last.getDate()) / 7)
  const today = dayKey(new Date())
  return (
    <div className="week-scroll">
      <div className="month">
        {DOW.map((d, i) => <span key={d} className={`month-dow ${i === 0 ? 'c-red' : ''}`}>{d}</span>)}
        {Array.from({ length: weeks * 7 }, (_, i) => {
          const d = addDays(first, i), key = dayKey(d), out = d.getMonth() !== month.getMonth()
          return (
            <div key={key} className={`month-day ${key === today ? 'today' : ''} ${out ? 'out' : ''}`}>
              <span className={`month-num ${i % 7 === 0 ? 'c-red' : ''}`}>{d.getDate()}{key === today && ' 오늘'}</span>
              {events.filter(e => e.at.startsWith(key)).sort((a, b) => a.at.localeCompare(b.at)).map(ev => (
                <button key={ev.id} className="month-ev" style={{ '--ev': colorOf(ev.part) }}>
                  <span className="cal-dot" /><span className="c-subtle">{hm(ev.at)}</span><span className="m month-ev-name">{ev.name}</span>
                  <EventInfo ev={ev} day={i % 7} up={i >= (weeks - 2) * 7} />
                </button>
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export const toEvent = a => ({ id: a.id, name: a.name, part: a.part, at: a.interviewAt, place: a.interviewPlace })

export default function Schedules() {
  const { state } = useStore()
  const nav = useNavigate()
  const [view, setView] = useState('월별')
  const [day, setDay] = useState(() => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()) })
  const events = state.applicants.filter(a => a.status.면접 && a.interviewAt).map(toEvent)
  const month = new Date(day.getFullYear(), day.getMonth(), 1), start = weekStart(day)
  const move = n => setDay(view === '월별' ? new Date(day.getFullYear(), day.getMonth() + n, 1) : addDays(day, n * 7))
  return (
    <div className="page">
      <div className="page-header" style={{ paddingRight: 0 }}><span className="h4">면접 일정</span><span className="spacer" />
        <Button variant="primary" onClick={() => nav('/schedules/new')}><Plus size={16} />일정 생성</Button></div>
      <section className="panel cal-panel">
        <div className="row gap-12" style={{ flexWrap: 'wrap' }}>
          <CalNav title={view === '월별' ? `${month.getFullYear()}년 ${month.getMonth() + 1}월` : `${koDay(start)} ~ ${koDay(addDays(start, 6))}`} onMove={move} />
          <span className="spacer" />
          <Segmented value={view} onChange={setView} options={['월별', '주별'].map(v => ({ value: v, label: v }))} />
        </div>
        <div className="cal-legend">{Object.entries(PART_COLORS).map(([p, c]) => <span key={p} style={{ '--ev': c }}><span className="cal-dot" />{p}</span>)}</div>
        {view === '월별' ? <MonthGrid month={month} events={events} /> : <WeekGrid start={start} events={events} />}
      </section>
    </div>
  )
}
