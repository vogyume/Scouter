import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Check, Sparkles } from 'lucide-react'
import { useLoading } from '../../store/useLoading.js'
import { useStore } from '../../store/useStore.js'
import PageTitle from '../../components/PageTitle.jsx'
import { addDays, koDay } from '../../lib/date.js'
import { BackLink, Button, Segmented, Select } from '../../components/ui/index.js'
import { CalNav, WeekGrid } from '../../components/Calendar.jsx'
import ScheduleCreateSkeleton from './ScheduleCreateSkeleton.jsx'
import { useScheduleDraft } from './useScheduleDraft.js'

function ScheduleCreate({ applicantId, backTo }) {
  const { session, toast } = useStore()
  const schedule = useScheduleDraft(applicantId)
  const { parts, part, people, selected, hopes, start, events } = schedule
  const [mode, setMode] = useState('전체')

  const changeMode = next => {
    setMode(next)
    if (next === '희망') schedule.showHopeWeek()
  }
  const placeAt = at => {
    if (schedule.isBusyAt(at)) return toast('같은 파트의 다른 면접과 시간이 겹쳐요')
    schedule.setTime(at)
  }
  const assignAll = () => {
    const count = schedule.assignAll()
    toast(
      count ? `희망 시간에 맞춰 ${count}명의 일정을 넣었어요. 저장하면 반영돼요` : '새로 넣을 수 있는 일정이 없어요',
    )
  }
  const save = () => {
    schedule.save()
    toast('면접 일정을 저장했어요')
  }

  return (
    <div className="page">
      <div className="page-header flush gap-8">
        <PageTitle hidden title="면접 일정 생성" />
        <BackLink to={backTo}>뒤로가기</BackLink>
        <span className="spacer" />
        <Button size="md" variant="subprimary" disabled={!people.length} onClick={assignAll}>
          <Sparkles size={16} />
          자동 생성
        </Button>
        <Button size="md" variant="primary" disabled={!schedule.dirty} onClick={save}>
          저장하기
        </Button>
      </div>
      <div className="body-row sched-row">
        <div className="sched-side">
          <div className="field">
            <span className="label">현재 학기</span>
            <span className="h7">20{session.semester}</span>
          </div>
          <div className="field">
            <span className="label">파트</span>
            {parts.length > 1 ? (
              <Select label="파트" value={part} options={parts} onChange={schedule.selectPart} />
            ) : (
              <span className="h7">{part ?? '—'}</span>
            )}
          </div>
          <div className="field">
            <span className="label">지원자 선택</span>
            {people.map(a => (
              <button
                key={a.id}
                className={`sched-person ${a.id === selected?.id ? 'sel' : ''}`}
                aria-pressed={a.id === selected?.id}
                onClick={() => schedule.selectApplicant(a.id)}
              >
                <span className="fill">{a.name}</span>
                {a.id === selected?.id ? (
                  <Check size={16} color="var(--violet-500)" />
                ) : (
                  schedule.infoOf(a).at && <small>일정 있음</small>
                )}
              </button>
            ))}
            {!people.length && <span className="b2 c-subtle">일정을 정할 지원자가 없어요</span>}
          </div>
          {selected && (
            <label className="field">
              <span className="label">면접 장소</span>
              <input
                className="input"
                value={schedule.infoOf(selected).place}
                placeholder="예: 동방"
                onChange={e => schedule.setPlace(e.target.value)}
              />
            </label>
          )}
        </div>
        <section className="panel cal-panel fill">
          <div className="row gap-12 wrap">
            <CalNav title={`${koDay(start)} ~ ${koDay(addDays(start, 6))}`} onMove={schedule.moveWeek} />
            <span className="spacer" />
            <Segmented
              label="시간표 보기"
              value={mode}
              onChange={changeMode}
              options={['전체', '희망'].map(v => ({ value: v, label: v }))}
            />
          </div>
          {mode === '희망' && selected && !hopes.length && (
            <span className="b2 c-subtle">{selected.name} 님이 낸 희망 시간이 없어요</span>
          )}
          <WeekGrid
            start={start}
            hopes={hopes}
            hopeOnly={mode === '희망'}
            onPick={selected ? placeAt : undefined}
            events={events.map(e =>
              e.id === selected?.id
                ? { ...e, color: 'var(--violet-500)', hint: '클릭으로 일정 제거' }
                : { ...e, muted: true },
            )}
            onEvent={e => {
              if (e.id === selected?.id) schedule.setTime(null)
            }}
          />
        </section>
      </div>
    </div>
  )
}

export default function ScheduleCreatePage() {
  const [searchParams] = useSearchParams()
  const loading = useLoading()
  const backTo = searchParams.get('from') === 'applicants' ? '/applicants?tab=면접' : '/schedules'
  if (loading) return <ScheduleCreateSkeleton backTo={backTo} />
  return <ScheduleCreate applicantId={searchParams.get('applicant')} backTo={backTo} />
}
