export function IconButton({ children, label, ...p }) {
  return (
    <button className="icon-btn" aria-label={label} title={label} {...p}>
      {children}
    </button>
  )
}
