import { useState } from 'react'
import { Plus, Trash2, X } from 'lucide-react'
import { ScoreInput, Select, IconButton } from './ui.jsx'

// 개인 질문 · 공통 질문 카드 (질문 / 배점 / 꼬리 질문 / 요구조건 / 질문자)
export default function QuestionCard({ q, members, onChange, onRemove, over }) {
  const [adding, setAdding] = useState(false)
  const [tag, setTag] = useState('')
  const ch = fn => { const n = structuredClone(q); fn(n); onChange(n) }
  return (
    <div className="card col gap-12 qcard" style={{ padding: 16 }}>
      <div className="row gap-8" style={{ alignItems: 'flex-start' }}>
        <textarea className="b1l sb fill" rows={1} value={q.text} placeholder="질문을 입력하세요"
          style={{ border: 0, outline: 'none', resize: 'none', padding: 0, background: 'none', lineHeight: 1.5, fieldSizing: 'content' }}
          onChange={e => ch(n => { n.text = e.target.value })} />
        <span className="row gap-6 b2 c-subtle"><ScoreInput value={q.max} max={over ? -1 : 100} onChange={v => ch(n => { n.max = v })} />점</span>
        {onRemove && <span className="hover-only"><IconButton label="질문 삭제" onClick={onRemove}><Trash2 size={16} /></IconButton></span>}
      </div>
      {q.from && <span className="cap c-subtle">근거 · {q.from}</span>}
      <textarea className="b2 c-subtle" value={(q.follow || []).join('\n')} placeholder="- 꼬리 질문을 한 줄씩 적어주세요"
        style={{ border: 0, outline: 'none', resize: 'none', padding: 0, background: 'none', lineHeight: 1.6, fieldSizing: 'content', minHeight: 20 }}
        onChange={e => ch(n => { n.follow = e.target.value.split('\n') })} />
      <div className="row gap-8" style={{ flexWrap: 'wrap' }}>
        {(q.tags || []).map((t, i) => <span key={i} className="tag">{t}<button className="hover-only" aria-label="요구조건 빼기" onClick={() => ch(n => { n.tags.splice(i, 1) })}><X size={11} /></button></span>)}
        {adding
          ? <input className="input" style={{ width: 160, height: 26 }} autoFocus value={tag} placeholder="요구조건 입력 후 Enter" onChange={e => setTag(e.target.value)}
              onBlur={() => setAdding(false)} onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing && tag.trim()) { ch(n => { (n.tags ??= []).push(tag.trim()) }); setTag(''); setAdding(false) } }} />
          : <button className="text-link" style={{ color: 'var(--text-neutral)', fontWeight: 500 }} onClick={() => setAdding(true)}><Plus size={12} />요구조건</button>}
      </div>
      <div className="field" style={{ marginTop: 4 }}>
        <span className="label">질문자</span>
        <Select value={q.asker} placeholder="질문자를 선택하세요" options={members.map(m => ({ value: m.id, label: m.name }))} onChange={v => ch(n => { n.asker = v })} />
      </div>
    </div>
  )
}
