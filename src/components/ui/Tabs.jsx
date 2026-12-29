import { Lock } from 'lucide-react'

// Tab 키는 선택된 탭으로만 들어가고, 탭 사이는 방향키·Home·End로 옮긴다
function TabList({ className, label, children }) {
  const onKeyDown = e => {
    const tabs = [...e.currentTarget.querySelectorAll('[role="tab"]:not(:disabled)')]
    const index = tabs.indexOf(document.activeElement)
    const next = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[e.key]
    if (next === undefined) return
    e.preventDefault()
    tabs[next].focus()
    tabs[next].click()
  }
  return (
    <div className={className} role="tablist" aria-label={label} onKeyDown={onKeyDown}>
      {children}
    </div>
  )
}

const tabProps = selected => ({ role: 'tab', 'aria-selected': selected, tabIndex: selected ? 0 : -1 })

export function ChipTabs({ tabs, value, onChange, label }) {
  return (
    <TabList className="chip-tabs" label={label}>
      {tabs.map(t => (
        <button
          key={t}
          className={`chip-tab ${t === value ? 'sel' : ''}`}
          {...tabProps(t === value)}
          onClick={() => onChange(t)}
        >
          {t}
        </button>
      ))}
    </TabList>
  )
}

export function UnderTabs({ tabs, value, onChange, label, locked = [], lockedHint }) {
  return (
    <TabList className="under-tabs" label={label}>
      {tabs.map(t =>
        locked.includes(t) ? (
          <button key={t} className="locked" {...tabProps(false)} disabled title={lockedHint}>
            <Lock size={13} strokeWidth={2.4} />
            {t}
          </button>
        ) : (
          <button key={t} className={t === value ? 'sel' : ''} {...tabProps(t === value)} onClick={() => onChange(t)}>
            {t}
          </button>
        ),
      )}
    </TabList>
  )
}
