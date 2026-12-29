export function Badge({ color = 'violet', className = '', children }) {
  return <span className={`badge ${color} ${className}`}>{children}</span>
}
