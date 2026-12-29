import { Search } from 'lucide-react'

export function SearchField({ value, onChange, placeholder = '이름으로 검색' }) {
  return (
    <div className="search">
      <Search size={14} />
      <input
        className="input"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
    </div>
  )
}
