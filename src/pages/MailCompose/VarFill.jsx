import { useState } from 'react'
import { VAR_TYPES } from '../../lib/mailVars.js'
import { Button, Chip } from '../../components/ui.jsx'
import TimePicker from '../../components/TimePicker.jsx'
import { VarCreate } from '../../components/VarPanel.jsx'
import AddPicker from './AddPicker.jsx'

// 직접 입력 변수 한 칸 (유형별 입력)
function VarInput({ v, label, value, onChange, members }) {
  if (v.type === '사람') {
    const list = value || []
    return (
      <div className="chip-input">
        {list.map(id => <Chip key={id} onRemove={() => onChange(list.filter(x => x !== id))}>{members.find(m => m.id === id)?.name}</Chip>)}
        <AddPicker label={list.length ? '추가' : '멤버를 선택해주세요'} options={members.filter(m => !list.includes(m.id)).map(m => ({ value: m.id, label: m.name }))} onPick={id => onChange([...list, id])} />
      </div>
    )
  }
  if (v.type === '시간') return <TimePicker label={label} value={value || ''} onChange={onChange} />
  return <input className="input" aria-label={label} type={v.type === '날짜' ? 'date' : v.type === '링크' ? 'url' : 'text'} value={value || ''}
    placeholder={v.type === '링크' ? 'https://' : '값을 입력하세요'} onChange={e => onChange(e.target.value)} />
}

// 메일 작성 오른쪽 칸: 직접 입력 변수 채우기 · 만들기. missing: 아직 비어 있는 변수
// onChange(변수, 값, 지원자?) 지원자는 사람마다 다른 변수일 때만 넘긴다
export default function VarFill({ vars, customs, missing, people, members, vals, onChange, onAdd }) {
  const [making, setMaking] = useState(false)
  const [type, setType] = useState('전체')
  const shown = customs.filter(v => type === '전체' || v.type === type)
  if (making) return <VarCreate vars={vars} onBack={() => setMaking(false)} onAdd={v => { onAdd(v); setMaking(false); setType('전체') }} />
  return (
    <>
      <div className="row"><span className="h7 fill">변수 채우기</span><Button size="xs" onClick={() => setMaking(true)}>변수 만들기</Button></div>
      <div className="row gap-4" style={{ flexWrap: 'wrap' }}>
        {['전체', ...VAR_TYPES].map(t => <button key={t} className="btn xs" aria-pressed={type === t} style={{ background: type === t ? 'var(--grey-op-100)' : undefined, fontWeight: type === t ? 600 : 400 }} onClick={() => setType(t)}>{t} ({customs.filter(v => t === '전체' || v.type === t).length})</button>)}
      </div>
      {shown.map(v => (
        <div key={v.name} className="field"><span className="b2 m">{v.name}{missing.includes(v) && <span className="cap c-red" style={{ marginLeft: 6 }}>아직 비어 있어요</span>}</span>
          {!v.per ? <VarInput v={v} label={v.name} members={members} value={vals[v.name]} onChange={x => onChange(v.name, x)} /> : (
            <div className="q-box">
              {people.map(a => <div key={a.id} className="field" style={{ gap: 6 }}><span className="cap m c-muted">{a.name}</span>
                <VarInput v={v} label={`${v.name} · ${a.name}`} members={members} value={vals[v.name]?.[a.id]} onChange={x => onChange(v.name, x, a.id)} /></div>)}
              {!people.length && <span className="b2 c-subtle">받는사람을 추가하면 채울 수 있어요</span>}
            </div>
          )}
        </div>
      ))}
      {!shown.length && <span className="b2 c-subtle">채울 변수가 없어요</span>}
    </>
  )
}
