import { useState } from 'react'
import { ArrowLeft, Calendar, Clock, Link2, MapPin, Plus, Type, User } from 'lucide-react'
import { AUTO_VARS, VAR_TYPES } from '../lib/mailVars.js'
import { Button, Switch } from './ui/index.js'

const ICONS = { 사람: User, 날짜: Calendar, 시간: Clock, 링크: Link2, 텍스트: Type, 장소: MapPin }

export function VarCreate({ vars, onAdd, onBack }) {
  const [type, setType] = useState(null)
  const [name, setName] = useState('')
  const [per, setPer] = useState(false)
  const trimmed = name.trim()
  const error = vars.some(v => v.name === trimmed)
    ? '같은 이름의 변수가 있어요'
    : /[{}]/.test(trimmed)
      ? '중괄호는 쓸 수 없어요'
      : ''
  const add = () => {
    if (trimmed && !error) onAdd({ name: trimmed, type, per })
  }
  return (
    <div className="col gap-16">
      <button className="text-link flat" onClick={() => (type ? setType(null) : onBack())}>
        <ArrowLeft size={14} />
        뒤로가기
      </button>
      {!type ? (
        <div className="col">
          {VAR_TYPES.map(t => {
            const Icon = ICONS[t]
            return (
              <button key={t} className="var-row" onClick={() => setType(t)}>
                <Icon size={16} />
                {t}
              </button>
            )
          })}
        </div>
      ) : (
        <>
          <label className="field">
            <span className="label">{type} 변수명</span>
            <input
              className={`input ${error ? 'invalid' : ''}`}
              autoFocus
              value={name}
              placeholder={type === '시간' ? '예: 안내 시작 시간' : '변수 이름'}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.nativeEvent.isComposing) add()
              }}
            />
            {error && <span className="cap c-red">{error}</span>}
          </label>
          <div className="row b2">
            <span className="fill">사람마다 다르게 설정</span>
            <Switch on={per} label="사람마다 다르게 설정" onChange={setPer} />
          </div>
          <Button block disabled={!trimmed || !!error} onClick={add}>
            추가하기
          </Button>
        </>
      )}
    </div>
  )
}

// 누르면 커서 위치에 변수를 넣는다
export default function VarPanel({ customs, onAdd, onInsert }) {
  const [creating, setCreating] = useState(false)
  const renderRow = v => {
    const Icon = ICONS[v.type]
    return (
      <button key={v.name} className="var-row" onMouseDown={e => e.preventDefault()} onClick={() => onInsert(v)}>
        <Icon size={16} />
        <span className="col min-w-0">
          {v.name}
          {v.per && <small>사람마다 다르게 설정</small>}
        </span>
      </button>
    )
  }
  if (creating)
    return (
      <VarCreate
        vars={[...AUTO_VARS, ...customs]}
        onBack={() => setCreating(false)}
        onAdd={v => {
          onAdd(v)
          setCreating(false)
        }}
      />
    )
  return (
    <div className="col gap-16">
      <button className="text-link flat c-violet" onClick={() => setCreating(true)}>
        <Plus size={14} />
        변수 만들기
      </button>
      <div className="col">
        <span className="cap m c-subtle pb-4">자동 입력 변수</span>
        {AUTO_VARS.map(renderRow)}
      </div>
      {customs.length > 0 && (
        <div className="col var-custom">
          <span className="cap m c-subtle pb-4">직접 입력 변수</span>
          {customs.map(renderRow)}
        </div>
      )}
    </div>
  )
}
