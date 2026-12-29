import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export function BackLink({ to, children }) {
  const navigate = useNavigate()
  return (
    <button className="back" onClick={() => (to ? navigate(to) : navigate(-1))}>
      <ArrowLeft size={16} />
      {children}
    </button>
  )
}
