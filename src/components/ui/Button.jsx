export function Button({ variant = 'secondary', size = 'md', block, className = '', children, ...p }) {
  return (
    <button className={`btn ${variant} ${size} ${block ? 'block' : ''} ${className}`} {...p}>
      {children}
    </button>
  )
}
