import { useState } from 'react'
import { GripVertical, X } from 'lucide-react'
import { ScoreInput, Select } from './ui.jsx'

// 개인 질문 · 공통 질문 카드 (질문 / 배점 / 꼬리 질문 / 요구조건 / 질문자)
// 상태: 기본 · 마우스 올림(드래그 핸들 + 삭제 버튼) · 끄는 중(그림자 + 놓을 위치 선) — Figma '질문 카드 · 상태'
export default function QuestionCard({ q, members, onChange, onRemove, over, handle, dragging }) {
  const [adding, setAdding] = useState(false)
  const [tag, setTag] = useState('')
  const ch = fn => { const n = structuredClone(q); fn(n); onChange(n) }
  return (
    <div className={`card qcard ${dragging ? 'dragging' : ''}`}>
      {handle && <span className="qcard-handle" aria-label="순서 바꾸기" {...handle}><GripVertical size={16} /></span>}
      {onRemove && <button className="qcard-cancel" aria-label="질문 삭제" onClick={onRemove}><X size={12} strokeWidth={3} /></button>}
      <div className="col gap-24">
        <div className="col gap-16">
          <div className="col gap-8">
            <div className="row gap-12" style={{ alignItems: 'flex-start' }}>
              <textarea className="qcard-title fill" rows={1} value={q.text} placeholder="질문을 입력하세요"
                onChange={e => ch(n => { n.text = e.target.value })} />
              <span className="row gap-8 b2 c-muted" style={{ flex: 'none' }}><ScoreInput value={q.max} max={over ? -1 : 100} onChange={v => ch(n => { n.max = v })} />점</span>
            </div>
            {q.from && <span className="cap c-subtle">근거 · {q.from}</span>}
            <textarea className="qcard-follow" value={(q.follow || []).join('\n')} placeholder="- 꼬리 질문을 한 줄씩 적어주세요"
              onChange={e => ch(n => { n.follow = e.target.value.split('\n') })} />
          </div>
          <div className="row gap-4" style={{ flexWrap: 'wrap' }}>
            {(q.tags || []).map((t, i) => <span key={i} className="tag">{t}<button className="hover-only" aria-label="요구조건 빼기" onClick={() => ch(n => { n.tags.splice(i, 1) })}><X size={11} /></button></span>)}
            {adding
              ? <input className="input" style={{ width: 160, height: 24 }} autoFocus value={tag} placeholder="요구조건 입력 후 Enter" onChange={e => setTag(e.target.value)}
                  onBlur={() => setAdding(false)} onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing && tag.trim()) { ch(n => { (n.tags ??= []).push(tag.trim()) }); setTag(''); setAdding(false) } }} />
              : <button className="qcard-add" onClick={() => setAdding(true)}>+ 요구조건</button>}
          </div>
        </div>
        <div className="field">
          <span className="label">질문자</span>
          <Select value={q.asker} placeholder="질문자를 선택하세요" options={members.map(m => ({ value: m.id, label: m.name }))} onChange={v => ch(n => { n.asker = v })} />
        </div>
      </div>
    </div>
  )
}
