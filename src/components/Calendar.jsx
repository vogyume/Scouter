import { CalendarCheck, ChevronLeft, ChevronRight, MapPin } from 'lucide-react'
import { INTERVIEW_MINS, PART_COLORS } from '../constants/recruiting.js'
import { DOW, addDays, dayKey, hm, koDay, koHour, koRange, weekStart } from '../lib/date.js'
import { minutesOf, withLanes } from '../lib/schedule.js'

// 08시 ~ 23시, 한 시간 64px
const FROM = 8
const TO = 23
const HOUR = 64
const colorOf = part => PART_COLORS[part] ?? 'var(--grey-500)'

export function CalNav({ title, onMove }) {
  return (
    <div className="row gap-12">
      <button className="cal-nav" aria-label="이전" onClick={() => onMove(-1)}>
        <ChevronLeft size={16} />
      </button>
      <h2 className="h6" aria-live="polite">
        {title}
      </h2>
      <button className="cal-nav" aria-label="다음" onClick={() => onMove(1)}>
        <ChevronRight size={16} />
      </button>
    </div>
  )
}

function EventInfo({ ev: event, day, up, hint }) {
  return (
    <span className={`cal-pop ${day >= 4 ? 'right' : ''} ${up ? 'up' : ''}`}>
      <span>
        <b className="h7">{event.name}</b> <span className="b2 c-subtle">{event.part} 파트</span>
      </span>
      <span className="row gap-8 b2">
        <CalendarCheck size={16} color="var(--text-subtle)" />
        {koRange(event.at, INTERVIEW_MINS)}
      </span>
      <span className="row gap-8 b2">
        <MapPin size={16} color="var(--text-subtle)" />
        {event.place || '장소 미정'}
      </span>
      {hint && <span className="b2 m c-violet">{hint}</span>}
    </span>
  )
}

// 주별 시간표. onPick이 있으면 빈칸을 선택할 수 있다
export function WeekGrid({ start, events, hopes = [], hopeOnly, onPick, onEvent }) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i))
  const today = dayKey(new Date())
  const top = mins => (mins / 60 - FROM) * HOUR
  return (
    <div className="week-scroll">
      <div className="week">
        <div className="week-head">
          <span />
          {days.map(day => (
            <span key={day} className={dayKey(day) === today ? 'c-violet' : ''}>
              {day.getMonth() + 1}.{day.getDate()} ({DOW[day.getDay()]})
            </span>
          ))}
        </div>
        <div className="week-body" style={{ height: (TO - FROM) * HOUR }}>
          <div className="week-hours">
            {Array.from({ length: TO - FROM }, (_, i) => (
              <span key={i} style={{ top: i * HOUR }}>
                {koHour(FROM + i)}
              </span>
            ))}
          </div>
          {days.map((day, dayIndex) => {
            const key = dayKey(day)
            return (
              <div key={key} className={`week-day ${key === today ? 'today' : ''}`}>
                {hopes
                  .filter(hope => hope.startsWith(key))
                  .map(hope => (
                    <span
                      key={hope}
                      className="week-hope"
                      style={{ top: top(minutesOf(hope)), height: (INTERVIEW_MINS / 60) * HOUR }}
                    />
                  ))}
                {onPick &&
                  Array.from({ length: (TO - FROM) * 2 - 1 }, (_, i) => {
                    const at = `${key}T${String(FROM + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`
                    return (
                      <button
                        key={at}
                        className="week-cell"
                        disabled={hopeOnly && !hopes.includes(at)}
                        style={{ top: (i * HOUR) / 2, height: HOUR / 2 }}
                        aria-label={`${koDay(day)} (${DOW[day.getDay()]}) ${hm(at)}`}
                        onClick={() => onPick(at)}
                      />
                    )
                  })}
                {withLanes(events.filter(e => e.at.startsWith(key))).map(event => (
                  <button
                    key={event.id}
                    className={`week-ev ${event.muted ? 'muted' : ''}`}
                    onClick={() => onEvent?.(event)}
                    style={{
                      '--ev': event.color ?? colorOf(event.part),
                      top: top(event.s) + 1,
                      height: (INTERVIEW_MINS / 60) * HOUR - 2,
                      left: `calc(${(event.lane / event.lanes) * 100}% + 1px)`,
                      width: `calc(${100 / event.lanes}% - 3px)`,
                    }}
                  >
                    <span className="week-ev-name">{event.name}</span>
                    <EventInfo ev={event} day={dayIndex} up={event.s >= 19 * 60} hint={event.hint} />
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

export function MonthGrid({ month, events }) {
  const first = weekStart(month)
  const last = new Date(month.getFullYear(), month.getMonth() + 1, 0)
  const weeks = Math.ceil((month.getDay() + last.getDate()) / 7)
  const today = dayKey(new Date())
  return (
    <div className="week-scroll">
      <div className="month">
        {DOW.map((d, i) => (
          <span key={d} className={`month-dow ${i === 0 ? 'c-red' : ''}`}>
            {d}
          </span>
        ))}
        {Array.from({ length: weeks * 7 }, (_, i) => {
          const date = addDays(first, i)
          const key = dayKey(date)
          const outside = date.getMonth() !== month.getMonth()
          return (
            <div key={key} className={`month-day ${key === today ? 'today' : ''} ${outside ? 'out' : ''}`}>
              <span className={`month-num ${i % 7 === 0 ? 'c-red' : ''}`}>
                {date.getDate()}
                {key === today && ' 오늘'}
              </span>
              {events
                .filter(e => e.at.startsWith(key))
                .sort((a, b) => a.at.localeCompare(b.at))
                .map(event => (
                  <button key={event.id} className="month-ev" style={{ '--ev': colorOf(event.part) }}>
                    <span className="cal-dot" />
                    <span className="c-subtle">{hm(event.at)}</span>
                    <span className="m month-ev-name">{event.name}</span>
                    <EventInfo ev={event} day={i % 7} up={i >= (weeks - 2) * 7} />
                  </button>
                ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}
