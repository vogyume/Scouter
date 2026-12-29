import { useLayoutEffect, useRef, useState } from 'react'
import { useStore } from '../store/useStore.js'
import { memberName } from '../lib/members.js'

// 면접관 채팅
export default function Chat({ list = [], onSend }) {
  const { state, session } = useStore()
  const [text, setText] = useState('')
  const listRef = useRef(null)
  useLayoutEffect(() => {
    listRef.current.scrollTop = listRef.current.scrollHeight
  }, [list.length])
  return (
    <div className="chat">
      <h2 className="h7 px-2">면접관 채팅</h2>
      <div className="chat-list" ref={listRef} role="log" aria-label="면접관 채팅">
        {list.length === 0 && <span className="b2 c-disabled px-2">아직 나눈 대화가 없어요</span>}
        {list.map(message => (
          <div key={message.id} className={`chat-msg ${message.author === session.me ? 'mine' : ''}`}>
            <span className="chat-who">
              {memberName(state.members, message.author)}
              {message.author === session.me && ' (나)'} · {message.time}
            </span>
            <div className="chat-bubble">{message.text}</div>
          </div>
        ))}
      </div>
      <textarea
        className="textarea memo-input"
        rows={1}
        aria-label="메시지"
        placeholder="메시지를 입력하고 Enter로 전송"
        value={text}
        onChange={e => setText(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault()
            if (text.trim()) {
              onSend(text.trim())
              setText('')
            }
          }
        }}
      />
    </div>
  )
}
