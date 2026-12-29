import { useLayoutEffect, useRef } from 'react'
import { memberName } from '../../lib/members.js'
import { Badge } from '../../components/ui/index.js'

// askers: { 질문 id: 멤버 id }, seen: 다녀온 질문 id
export default function Timeline({ sections, currentId, seen, askers = {}, members, onPick }) {
  const listRef = useRef(null)
  const count = sections.reduce((n, s) => n + s.questions.length, 0)
  // 현재 질문의 아래끝을 60% 선에 맞춘다. 목록 끝에는 20% 여백을 둔다
  const scrollToCurrent = smooth => {
    const list = listRef.current
    if (!list || getComputedStyle(list).overflowY === 'visible') return
    list.style.paddingBottom = Math.round(list.clientHeight * 0.2) + 'px'
    const current = list.querySelector('.tl-q.cur')
    if (!current) return updateFade()
    const scrollTop = list.scrollTop
    const maxTop = list.scrollHeight - list.clientHeight
    const top = Math.min(maxTop, Math.max(0, current.offsetTop + current.offsetHeight - list.clientHeight * 0.6))
    if (Math.abs(top - scrollTop) < 1) return updateFade()
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    list.scrollTo({ top, behavior: smooth && !reduceMotion ? 'smooth' : 'auto' })
    updateFade()
  }
  // 가려진 질문이 있는 쪽만 흐리게
  const updateFade = () => {
    const list = listRef.current
    if (!list) return
    const reserve = parseFloat(list.style.paddingBottom) || 0
    list.classList.toggle('fade-top', list.scrollTop > 1)
    list.classList.toggle('fade-bottom', list.scrollTop + list.clientHeight < list.scrollHeight - reserve - 1)
  }
  // 첫 진입·탭 전환은 애니메이션 없이
  useLayoutEffect(() => {
    scrollToCurrent(false)
  }, [])
  useLayoutEffect(() => {
    scrollToCurrent(true)
  }, [currentId, count])
  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    let last = null
    const observer = new ResizeObserver(([entry]) => {
      const box = entry.borderBoxSize?.[0]
      const width = Math.round(box ? box.inlineSize : entry.contentRect.width)
      const height = Math.round(box ? box.blockSize : entry.contentRect.height)
      // 폭이 바뀌면 줄바꿈이 달라져 즉시 맞춘다
      if (last && last.width !== width) scrollToCurrent(false)
      else if (last && last.height !== height) scrollToCurrent(true)
      last = { width, height }
    })
    observer.observe(list)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="timeline tl-scroll" ref={listRef} onScroll={updateFade}>
      {sections.map(section => (
        <div key={section.key} className="tl-group">
          <h3 className="tl-sec">{section.name}</h3>
          {section.questions.length === 0 && <div className="tl-q c-disabled">질문이 없어요</div>}
          {section.questions.map(question => (
            <button
              key={question.id}
              className={`tl-q ${question.id === currentId ? 'cur' : seen.includes(question.id) ? 'done' : ''}`}
              aria-current={question.id === currentId || undefined}
              onClick={() => onPick(question.id)}
            >
              <span className="fill">
                {section.key === 'personal' && question.from ? `${question.from}: ` : ''}
                {question.text}
              </span>
              <Badge color={askers[question.id] ? 'violet' : 'grey'}>
                {askers[question.id] ? memberName(members, askers[question.id]) : '미할당'}
              </Badge>
            </button>
          ))}
        </div>
      ))}
    </div>
  )
}
