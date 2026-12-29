import { useState } from 'react'
import { VAR_TYPES } from '../../lib/mailVars.js'
import { Button, Chip } from '../../components/ui/index.js'
import TimePicker from '../../components/TimePicker.jsx'
import { VarCreate } from '../../components/VarPanel.jsx'
import AddPicker from './AddPicker.jsx'

// 변수 유형별 입력칸
function VarInput({ variable, label, value, onChange, members }) {
  if (variable.type === '사람') {
    const list = value || []
    return (
      <div className="chip-input">
        {list.map(id => (
          <Chip key={id} onRemove={() => onChange(list.filter(x => x !== id))}>
            {members.find(m => m.id === id)?.name}
          </Chip>
        ))}
        <AddPicker
          label={list.length ? '추가' : '멤버를 선택해주세요'}
          options={members.filter(m => !list.includes(m.id)).map(m => ({ value: m.id, label: m.name }))}
          onPick={id => onChange([...list, id])}
        />
      </div>
    )
  }
  if (variable.type === '시간') return <TimePicker label={label} value={value || ''} onChange={onChange} />
  return (
    <input
      className="input"
      aria-label={label}
      type={variable.type === '날짜' ? 'date' : variable.type === '링크' ? 'url' : 'text'}
      value={value || ''}
      placeholder={variable.type === '링크' ? 'https://' : '값을 입력하세요'}
      onChange={e => onChange(e.target.value)}
    />
  )
}

// missing: 아직 값이 없는 변수
// onChange(변수, 값, 지원자?): 지원자는 per 변수일 때만
export default function VarFill({ vars, customs, missing, people, members, values, onChange, onAdd }) {
  const [creating, setCreating] = useState(false)
  const [type, setType] = useState('전체')
  const shown = customs.filter(v => type === '전체' || v.type === type)
  if (creating)
    return (
      <VarCreate
        vars={vars}
        onBack={() => setCreating(false)}
        onAdd={v => {
          onAdd(v)
          setCreating(false)
          setType('전체')
        }}
      />
    )
  return (
    <>
      <div className="row">
        <h2 className="h7 fill">변수 채우기</h2>
        <Button size="xs" onClick={() => setCreating(true)}>
          변수 만들기
        </Button>
      </div>
      <div className="row gap-4 wrap">
        {['전체', ...VAR_TYPES].map(t => (
          <button
            key={t}
            className={`btn xs pick ${type === t ? 'on' : ''}`}
            aria-pressed={type === t}
            onClick={() => setType(t)}
          >
            {t} ({customs.filter(v => t === '전체' || v.type === t).length})
          </button>
        ))}
      </div>
      {shown.map(variable => (
        <div key={variable.name} className="field">
          <span className="b2 m">
            {variable.name}
            {missing.includes(variable) && <span className="cap c-red ml-6">아직 비어 있어요</span>}
          </span>
          {!variable.per ? (
            <VarInput
              variable={variable}
              label={variable.name}
              members={members}
              value={values[variable.name]}
              onChange={x => onChange(variable.name, x)}
            />
          ) : (
            <div className="q-box">
              {people.map(a => (
                <div key={a.id} className="field">
                  <span className="cap m c-muted">{a.name}</span>
                  <VarInput
                    variable={variable}
                    label={`${variable.name} · ${a.name}`}
                    members={members}
                    value={values[variable.name]?.[a.id]}
                    onChange={x => onChange(variable.name, x, a.id)}
                  />
                </div>
              ))}
              {!people.length && <span className="b2 c-subtle">받는사람을 추가하면 채울 수 있어요</span>}
            </div>
          )}
        </div>
      ))}
      {!shown.length && <span className="b2 c-subtle">채울 변수가 없어요</span>}
    </>
  )
}
