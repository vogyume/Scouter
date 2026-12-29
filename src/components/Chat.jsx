import { useLayoutEffect, useRef, useState } from 'react'
import { useStore } from '../store.jsx'
import { memberName } from '../lib/members.js'

// 면접 진행 중 오른쪽 패널: 면접관끼리 나누는 채팅 (면접을 종료하면 평가 패널로 바뀜)
export default function Chat({ list = [], onSend }) {
  const { state, session } = useStore()
  const [text, setText] = useState('')
  const box = useRef(null)
  useLayoutEffect(() => { box.current.scrollTop = box.current.scrollHeight }, [list.length]) // 새 메시지가 보이게
  return (
    <div className="chat">
      <span className="h7" style={{ padding: '0 2px' }}>면접관 채팅</span>
      <div className="chat-list" ref={box} role="log" aria-label="면접관 채팅">
        {list.length === 0 && <span className="b2 c-disabled" style={{ padding: '0 2px' }}>아직 나눈 대화가 없어요</span>}
        {list.map(m => (
          <div key={m.id} className={`chat-msg ${m.author === session.me ? 'mine' : ''}`}>
            <span className="chat-who">{memberName(state.members, m.author)}{m.author === session.me && ' (나)'} · {m.time}</span>
            <div className="chat-bubble">{m.text}</div>
          </div>
        ))}
      </div>
      <textarea className="textarea memo-input" rows={1} aria-label="메시지" placeholder="메시지를 입력하고 Enter로 전송" value={text} onChange={e => setText(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); if (text.trim()) { onSend(text.trim()); setText('') } } }} />
    </div>
  )
}
