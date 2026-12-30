import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { useLoading } from '../store/useLoading.js'
import { useStore } from '../store/useStore.js'
import PageTitle from '../components/PageTitle.jsx'
import { PART_COLORS } from '../constants/recruiting.js'
import { addDays, koDay, startOfDay, weekStart } from '../lib/date.js'
import { toEvent } from '../lib/schedule.js'
import { Button, Segmented } from '../components/ui/index.js'
import { CalNav, MonthGrid, WeekGrid, WeekSkeleton } from '../components/Calendar.jsx'

export default function Schedules() {
  const { state } = useStore()
  const navigate = useNavigate()
  const loading = useLoading()
  const [view, setView] = useState('월별')
  const [day, setDay] = useState(() => startOfDay(new Date()))
  const events = loading ? [] : state.applicants.filter(a => a.status.면접 && a.interviewAt).map(toEvent)
  const month = new Date(day.getFullYear(), day.getMonth(), 1)
  const start = weekStart(day)
  const move = n => setDay(view === '월별' ? new Date(day.getFullYear(), day.getMonth() + n, 1) : addDays(day, n * 7))
  return (
    <div className="page">
      <div className="page-header flush">
        <PageTitle title="면접 일정" loading={loading} />
        <span className="spacer" />
        <Button size="md" variant="primary" onClick={() => navigate('/schedules/new')}>
          <Plus size={16} />
          일정 생성
        </Button>
      </div>
      <section className="panel cal-panel">
        <div className="row gap-12 wrap">
          <CalNav
            title={
              view === '월별'
                ? `${month.getFullYear()}년 ${month.getMonth() + 1}월`
                : `${koDay(start)} ~ ${koDay(addDays(start, 6))}`
            }
            onMove={move}
          />
          <span className="spacer" />
          <Segmented
            label="달력 보기"
            value={view}
            onChange={setView}
            options={['월별', '주별'].map(v => ({ value: v, label: v }))}
          />
        </div>
        <div className="cal-legend">
          {Object.entries(PART_COLORS).map(([part, color]) => (
            <span key={part} style={{ '--ev': color }}>
              <span className="cal-dot" />
              {part}
            </span>
          ))}
        </div>
        {view === '월별' && <MonthGrid month={month} events={events} loading={loading} />}
        {view === '주별' && (loading ? <WeekSkeleton start={start} /> : <WeekGrid start={start} events={events} />)}
      </section>
    </div>
  )
}
