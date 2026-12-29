import { useState } from 'react'
import { useStore } from '../../store/useStore.js'
import { Chip } from '../../components/ui/index.js'
import AddPicker from './AddPicker.jsx'

// 받는사람(지원자)과 숨은참조(멤버)
export default function Recipients({ to, onTo, bcc, onBcc }) {
  const { state } = useStore()
  const [showAllBcc, setShowAllBcc] = useState(false)
  return (
    <>
      <div className="editor-row">
        <span className="label">받는사람</span>
        <div className="row gap-6 fill wrap">
          {to.map(id => (
            <Chip key={id} onRemove={() => onTo(to.filter(x => x !== id))}>
              {state.applicants.find(a => a.id === id)?.name}
            </Chip>
          ))}
          {to.length > 0 && <span className="vsep" />}
          <AddPicker
            label="지원자 추가"
            options={state.applicants.filter(a => !to.includes(a.id)).map(a => ({ value: a.id, label: a.name }))}
            onPick={id => onTo([...to, id])}
          />
        </div>
      </div>
      <div className="editor-row">
        <span className="label">숨은참조</span>
        <div className="row gap-6 fill wrap">
          {(showAllBcc ? bcc : bcc.slice(0, 3)).map(id => (
            <Chip key={id} onRemove={() => onBcc(bcc.filter(x => x !== id))}>
              {state.members.find(m => m.id === id)?.name}
            </Chip>
          ))}
          {!showAllBcc && bcc.length > 3 && (
            <button className="b2 c-subtle" onClick={() => setShowAllBcc(true)}>
              외 {bcc.length - 3}명
            </button>
          )}
          <AddPicker
            label="멤버 추가"
            options={state.members.filter(m => !bcc.includes(m.id)).map(m => ({ value: m.id, label: m.name }))}
            onPick={id => onBcc([...bcc, id])}
          />
        </div>
      </div>
    </>
  )
}
