// size: lg(40, 본문 · 창) | md(32, 화면 우측 상단) | sm(28) | xs(24)
export function Button({ variant = 'secondary', size = 'lg', block, className = '', children, ...p }) {
  return (
    <button className={`btn ${variant} ${size} ${block ? 'block' : ''} ${className}`} {...p}>
      {children}
    </button>
  )
}
