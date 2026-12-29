import { useEffect, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { ChevronDown, ChevronUp, ChevronsLeft, ChevronsRight, Sun } from 'lucide-react'
import { useStore } from '../store/useStore.js'

// Figma SNB 아이콘
const ICONS = {
  design: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path
        d="M12 1.33H8.67c0 .37-.3.67-.67.67s-.67-.3-.67-.67H4c-.73 0-1.33.6-1.33 1.33v10.67c0 .73.6 1.33 1.33 1.33h8c.73 0 1.33-.6 1.33-1.33V2.67c0-.73-.6-1.34-1.33-1.34Z"
        fill="#455A64"
      />
      <path
        d="M12 13.67H4c-.2 0-.33-.14-.33-.34V2.67c0-.2.13-.34.33-.34h8c.2 0 .33.14.33.34v10.66c0 .2-.13.34-.33.34Z"
        fill="#fff"
      />
      <path
        d="M8.67 1.33c0 .37-.3.67-.67.67s-.67-.3-.67-.67H5v1.34c0 .36.3.66.67.66h4.66c.37 0 .67-.3.67-.66V1.33H8.67Z"
        fill="#90A4AE"
      />
      <path
        d="M8 0c-.73 0-1.33.6-1.33 1.33S7.27 2.67 8 2.67s1.33-.6 1.33-1.34C9.33.6 8.73 0 8 0Zm0 2c-.37 0-.67-.3-.67-.67S7.63.67 8 .67s.67.3.67.66c0 .37-.3.67-.67.67Z"
        fill="#90A4AE"
      />
      <path d="m10.2 6.2-3 3-1.4-1.43-.83.83 2.26 2.23 3.8-3.8-.83-.83Z" fill="#4CAF50" />
    </svg>
  ),
  applicants: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path
        d="M13.33 2.33H2.67c-.74 0-1.34.6-1.34 1.34v8.66c0 .74.6 1.34 1.34 1.34h1.66v-.44A.66.66 0 0 1 4 12.67c0-.37.3-.67.67-.67s.66.3.66.67c0 .23-.13.46-.33.56v.44h6v-.44a.66.66 0 0 1-.33-.56c0-.37.3-.67.66-.67.37 0 .67.3.67.67 0 .23-.13.46-.33.56v.44h1.66c.74 0 1.34-.6 1.34-1.34V3.67c0-.74-.6-1.34-1.34-1.34Z"
        fill="#673AB7"
      />
      <circle cx="8" cy="6" r="1.33" fill="#D1C4E9" />
      <path d="M10.33 9.33S9.7 8 8 8 5.67 9.33 5.67 9.33V10h4.66v-.67Z" fill="#D1C4E9" />
    </svg>
  ),
  schedule: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M1.67 12.67v-8h12.66v8c0 .73-.6 1.33-1.33 1.33H3c-.73 0-1.33-.6-1.33-1.33Z" fill="#CFD8DC" />
      <path d="M14.33 3.33v2H1.67v-2C1.67 2.6 2.27 2 3 2h10c.73 0 1.33.6 1.33 1.33Z" fill="#F44336" />
      <circle cx="11" cy="3.33" r="1" fill="#B71C1C" />
      <circle cx="5" cy="3.33" r="1" fill="#B71C1C" />
      <path
        d="M11 1c-.37 0-.67.3-.67.67v1.66c0 .37.3.67.67.67s.67-.3.67-.67V1.67C11.67 1.3 11.37 1 11 1ZM5 1c-.37 0-.67.3-.67.67v1.66c0 .37.3.67.67.67s.67-.3.67-.67V1.67C5.67 1.3 5.37 1 5 1Z"
        fill="#B0BEC5"
      />
      <path
        d="M5.67 6.67H4.33V8h1.34V6.67Zm2 0H6.33V8h1.34V6.67Zm2 0H8.33V8h1.34V6.67Zm2 0h-1.34V8h1.34V6.67Zm-6 2H4.33V10h1.34V8.67Zm2 0H6.33V10h1.34V8.67Zm2 0H8.33V10h1.34V8.67Zm2 0h-1.34V10h1.34V8.67Zm-6 2H4.33V12h1.34v-1.33Zm2 0H6.33V12h1.34v-1.33Zm2 0H8.33V12h1.34v-1.33Zm2 0h-1.34V12h1.34v-1.33Z"
        fill="#90A4AE"
      />
    </svg>
  ),
  mail: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path
        d="M13.33 13.67H2.67c-.74 0-1.34-.6-1.34-1.34V5.37c0-.44.2-.84.57-1.1L8 0l6.1 4.27c.37.23.57.66.57 1.1v6.96c0 .74-.6 1.34-1.34 1.34Z"
        fill="#78909C"
      />
      <path d="M12 3.67H4V11h8V3.67Z" fill="#fff" />
      <path d="m8 4.53-2 2.6h4l-2-2.6Z" fill="#9C27B0" />
      <path
        d="M13.33 13.67H2.67c-.74 0-1.34-.6-1.34-1.34V5.67L8 10l6.67-4.33v6.66c0 .74-.6 1.34-1.34 1.34Z"
        fill="#CFD8DC"
      />
      <path d="m8 9.33.67-.43V6.67H7.33V8.9l.67.43Z" fill="#9C27B0" />
    </svg>
  ),
  members: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path
        d="M.67 11.57S1.6 9.47 4 9.47s3.33 2.1 3.33 2.1v1.1H.67v-1.1Zm14.66 0S14.4 9.47 12 9.47s-3.33 2.1-3.33 2.1v1.1h6.66v-1.1Z"
        fill="#455A64"
      />
      <circle cx="8" cy="5.67" r="2" fill="#FFB74D" />
      <path d="M12 11.37s-1.1-2.5-4-2.5-4 2.5-4 2.5v1.3h8v-1.3Z" fill="#607D8B" />
      <circle cx="4" cy="7" r="1.67" fill="#FFA726" />
      <circle cx="12" cy="7" r="1.67" fill="#FFA726" />
    </svg>
  ),
}

function Logo({ small }) {
  return (
    <div className="snb-logo">
      <svg width="46" height="20" viewBox="0 0 46 20">
        <circle cx="10" cy="10" r="10" fill="#333d4b" />
        <circle cx="22" cy="10" r="10" fill="#8b95a1" />
        <path d="M30 2 L44 18 L30 18 Z" fill="#d1d6db" />
      </svg>
      {!small && 'SCOUTER'}
    </div>
  )
}

function useMedia(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const media = window.matchMedia(query)
    const handleChange = e => setMatches(e.matches)
    media.addEventListener('change', handleChange)
    return () => media.removeEventListener('change', handleChange)
  }, [query])
  return matches
}

export default function SNB() {
  // 1440 미만은 접힌 상태로 시작, 768 미만은 상단 바
  const narrow = useMedia('(max-width: 1439px)')
  const mobile = useMedia('(max-width: 767px)')
  const [pref, setPref] = useState(null)
  const [prevNarrow, setPrevNarrow] = useState(narrow)
  if (narrow !== prevNarrow) {
    setPrevNarrow(narrow)
    setPref(null) // 폭이 바뀌면 직접 여닫은 상태를 잊는다
  }
  const open = mobile ? false : (pref ?? !narrow)
  const setOpen = v => setPref(v)
  const [mailOpen, setMailOpen] = useState(true)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { state, api, reset, toast } = useStore()
  const itemClass = active => `snb-item ${active ? 'active' : ''}`
  const mailActive = pathname.startsWith('/mail')

  if (!open) {
    return (
      <aside className="snb closed">
        <div className="snb-brand">
          {mobile ? (
            <button onClick={() => navigate('/applicants')} aria-label="홈">
              <Logo small />
            </button>
          ) : (
            <button className="icon-btn" onClick={() => setOpen(true)} aria-label="펼치기">
              <ChevronsRight size={16} />
            </button>
          )}
        </div>
        <nav className="snb-nav">
          <NavLink to="/design" className={({ isActive }) => itemClass(isActive)} title="평가 설계">
            {ICONS.design}
          </NavLink>
          <NavLink
            to="/applicants"
            className={({ isActive }) => itemClass(isActive || pathname.startsWith('/interview'))}
            title="지원자"
          >
            {ICONS.applicants}
          </NavLink>
          <NavLink to="/schedules" className={({ isActive }) => itemClass(isActive)} title="면접 일정">
            {ICONS.schedule}
          </NavLink>
          <NavLink to="/mail/sent" className={() => itemClass(mailActive)} title="메일">
            {ICONS.mail}
          </NavLink>
          <div className="snb-divider" />
          <NavLink to="/members" className={({ isActive }) => itemClass(isActive)} title="멤버">
            {ICONS.members}
          </NavLink>
        </nav>
        <div className="snb-foot">
          <span className="avatar">F</span>
        </div>
      </aside>
    )
  }

  return (
    <aside className="snb">
      <div className="snb-brand">
        <button onClick={() => navigate('/applicants')} aria-label="홈">
          <Logo />
        </button>
        <button className="icon-btn" onClick={() => setOpen(false)} aria-label="접기">
          <ChevronsLeft size={16} />
        </button>
      </div>
      <div className="snb-guide">
        <button onClick={() => toast('가이드는 시안 범위 밖이에요')}>가이드</button>
        <i />
        <button onClick={() => toast('의견 보내기는 시안 범위 밖이에요')}>의견 보내기</button>
      </div>
      <nav className="snb-nav">
        <NavLink to="/design" className={({ isActive }) => itemClass(isActive)}>
          {ICONS.design}평가 설계
        </NavLink>
        <NavLink
          to="/applicants"
          className={({ isActive }) => itemClass(isActive || pathname.startsWith('/interview'))}
        >
          {ICONS.applicants}지원자
        </NavLink>
        <NavLink to="/schedules" className={({ isActive }) => itemClass(isActive)}>
          {ICONS.schedule}면접 일정
        </NavLink>
        <div className="snb-mail">
          <button className="snb-item" aria-expanded={mailOpen} onClick={() => setMailOpen(o => !o)}>
            {ICONS.mail}메일
            <span className="chev">{mailOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</span>
          </button>
          {mailOpen && (
            <div className="snb-sub">
              <NavLink
                to="/mail/sent"
                className={() => itemClass(pathname.startsWith('/mail/sent') || pathname === '/mail/compose')}
              >
                발송
              </NavLink>
              <NavLink to="/mail/templates" className={() => itemClass(pathname.startsWith('/mail/templates'))}>
                템플릿
              </NavLink>
            </div>
          )}
        </div>
        <div className="snb-divider" />
        <NavLink to="/members" className={({ isActive }) => itemClass(isActive)}>
          {ICONS.members}멤버
        </NavLink>
      </nav>
      <div className="snb-foot">
        <span className="avatar" title="멤버1">
          F
        </span>
        <div className="row gap-4">
          <button className="text-link" onClick={api.session.toggleRole} title="시안 확인용 권한 전환 (Admin · HM)">
            {state.role}
          </button>
          <button className="text-link" onClick={reset} title="예시 데이터 초기화">
            초기화
          </button>
          <button className="icon-btn" aria-label="테마">
            <Sun size={16} />
          </button>
        </div>
      </div>
    </aside>
  )
}
