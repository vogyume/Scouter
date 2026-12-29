import { useLayoutEffect, useRef } from 'react'
import { memberName } from '../../lib/members.js'
import { Badge } from '../../components/ui.jsx'

// 면접 질문지 목록. 질문마다 할당된 질문자를 보여준다. askers: { 질문: 멤버 }, seen: 이미 다녀온 질문. 순서대로 묻지 않을 수 있어 위치가 아니라 실제로 연 질문만 표시
export default function Timeline({ sections, currentId, seen, askers = {}, members, onPick }) {
  const tlRef = useRef(null)
  const count = sections.reduce((n, s) => n + s.questions.length, 0)
  // 질문지 목록 자동 스크롤: 패널 아래 20%는 비워 둔다(목록 끝이 80% 선 위로 올라가지 않음).
  // 현재 질문이 위쪽 80% 안에 있으면 그대로 두고, 아래 20%로 들어가면 80% 선까지만 올리고,
  // 위로 가려지면 바로 앞 항목까지 보일 만큼만 내린다. 사용자가 직접 스크롤하지 않아도 됨.
  const followCur = smooth => {
    const el = tlRef.current
    if (!el || getComputedStyle(el).overflowY === 'visible') return
    el.style.paddingBottom = Math.round(el.clientHeight * 0.2) + 'px'
    const cur = el.querySelector('.tl-q.cur')
    if (!cur) return updateFade()
    // 질문 위치만으로 스크롤 값을 정해 내려갈 때와 올라갈 때 같은 자리에 오도록 한다
    // 아래끝을 60% 선에 맞추고(그 위 질문은 스크롤 0), 끝에서는 하단 20% 여백에서 멈춘다
    const st = el.scrollTop, max = el.scrollHeight - el.clientHeight
    const top = Math.min(max, Math.max(0, cur.offsetTop + cur.offsetHeight - el.clientHeight * 0.6))
    if (Math.abs(top - st) < 1) return updateFade()
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({ top, behavior: smooth && !reduce ? 'smooth' : 'auto' })
    updateFade()
  }
  // 위·아래로 가려진 질문이 있을 때만 가장자리 페이드
  const updateFade = () => {
    const el = tlRef.current
    if (!el) return
    const reserve = parseFloat(el.style.paddingBottom) || 0
    el.classList.toggle('fade-top', el.scrollTop > 1)
    el.classList.toggle('fade-bottom', el.scrollTop + el.clientHeight < el.scrollHeight - reserve - 1)
  }
  useLayoutEffect(() => { followCur(false) }, []) // 첫 진입·탭 전환: 동작 없이
  useLayoutEffect(() => { followCur(true) }, [currentId, count]) // 질문 이동: 부드럽게
  useLayoutEffect(() => {
    const el = tlRef.current
    if (!el) return
    let last = null
    const ro = new ResizeObserver(([e]) => {
      const b = e.borderBoxSize?.[0]
      const w = Math.round(b ? b.inlineSize : e.contentRect.width), h = Math.round(b ? b.blockSize : e.contentRect.height)
      if (last && last.w !== w) { followCur(false) } // 폭이 바뀌면 줄바꿈이 달라져 즉시 맞춤
      else if (last && last.h !== h) followCur(true) // 높이만 바뀌면(가운데 내용 길이 차이) 같은 규칙으로 부드럽게
      last = { w, h }
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <div className="timeline tl-scroll" ref={tlRef} onScroll={updateFade}>
      {sections.map(s => (
        <div key={s.key} className="tl-group">
          <h3 className="tl-sec">{s.name}</h3>
          {s.questions.length === 0 && <div className="tl-q c-disabled">질문이 없어요</div>}
          {s.questions.map(q => <button key={q.id} className={`tl-q ${q.id === currentId ? 'cur' : seen.includes(q.id) ? 'done' : ''}`} aria-current={q.id === currentId || undefined} onClick={() => onPick(q.id)}>
            <span className="fill">{s.key === 'personal' && q.from ? `${q.from}: ` : ''}{q.text}</span>
            <Badge color={askers[q.id] ? 'violet' : 'grey'}>{askers[q.id] ? memberName(members, askers[q.id]) : '미할당'}</Badge>
          </button>)}
        </div>
      ))}
    </div>
  )
}
