import { useState } from 'react'
import { ArrowLeft, Calendar, Clock, Link2, MapPin, Plus, Type, User } from 'lucide-react'
import { AUTO_VARS, VAR_TYPES } from '../lib/mailVars.js'
import { Button, Switch } from './ui.jsx'

const ICONS = { 사람: User, 날짜: Calendar, 시간: Clock, 링크: Link2, 텍스트: Type, 장소: MapPin }

// 변수 만들기: 유형 고르기 → 이름 · 사람마다 다르게 설정 → 추가
export function VarCreate({ vars, onAdd, onBack }) {
  const [type, setType] = useState(null)
  const [name, setName] = useState('')
  const [per, setPer] = useState(false)
  const n = name.trim()
  const error = vars.some(v => v.name === n) ? '같은 이름의 변수가 있어요' : /[{}]/.test(n) ? '중괄호는 쓸 수 없어요' : ''
  const add = () => { if (n && !error) onAdd({ name: n, type, per }) }
  return (
    <div className="col gap-16">
      <button className="text-link" style={{ alignSelf: 'flex-start', padding: 0 }} onClick={() => (type ? setType(null) : onBack())}><ArrowLeft size={14} />뒤로가기</button>
      {!type ? (
        <div className="col">{VAR_TYPES.map(t => { const Icon = ICONS[t]; return <button key={t} className="var-row" onClick={() => setType(t)}><Icon size={16} />{t}</button> })}</div>
      ) : (
        <>
          <label className="field"><span className="label">{type} 변수명</span>
            <input className={`input ${error ? 'invalid' : ''}`} autoFocus value={name} placeholder={type === '시간' ? '예: 안내 시작 시간' : '변수 이름'} onChange={e => setName(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) add() }} />
            {error && <span className="cap c-red">{error}</span>}</label>
          <div className="row b2"><span className="fill">사람마다 다르게 설정</span><Switch on={per} label="사람마다 다르게 설정" onChange={setPer} /></div>
          <Button block disabled={!n || !!error} onClick={add}>추가하기</Button>
        </>
      )}
    </div>
  )
}

// 템플릿 작성 화면의 변수 목록. 누르면 커서 위치에 들어간다
export default function VarPanel({ customs, onAdd, onInsert }) {
  const [making, setMaking] = useState(false)
  const row = v => { const Icon = ICONS[v.type]; return (
    <button key={v.name} className="var-row" onMouseDown={e => e.preventDefault()} onClick={() => onInsert(v)}><Icon size={16} />
      <span className="col" style={{ minWidth: 0 }}>{v.name}{v.per && <small>사람마다 다르게 설정</small>}</span></button>) }
  if (making) return <VarCreate vars={[...AUTO_VARS, ...customs]} onBack={() => setMaking(false)} onAdd={v => { onAdd(v); setMaking(false) }} />
  return (
    <div className="col gap-16">
      <button className="text-link c-violet" style={{ alignSelf: 'flex-start', padding: 0 }} onClick={() => setMaking(true)}><Plus size={14} />변수 만들기</button>
      <div className="col"><span className="cap m c-subtle" style={{ paddingBottom: 4 }}>자동 입력 변수</span>{AUTO_VARS.map(row)}</div>
      {customs.length > 0 && <div className="col" style={{ borderTop: '1px solid var(--line)', paddingTop: 16 }}><span className="cap m c-subtle" style={{ paddingBottom: 4 }}>직접 입력 변수</span>{customs.map(row)}</div>}
    </div>
  )
}
