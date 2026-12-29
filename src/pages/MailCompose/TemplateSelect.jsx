import { useNavigate } from 'react-router-dom'
import { Select } from '../../components/ui/index.js'

export default function TemplateSelect({ value, templates, isTemplate, onChange }) {
  const navigate = useNavigate()
  const emptyLabel = isTemplate ? '빈 템플릿 · 처음부터 작성' : '빈 메일로 작성 · 처음부터 작성'
  const renderTop = close => (
    <>
      <button
        className="opt"
        onClick={() => {
          onChange('')
          close()
        }}
      >
        {emptyLabel}
      </button>
      <div className="sep" />
    </>
  )
  const renderBottom = close => (
    <>
      <div className="sep" />
      <button
        className="opt c-subtle"
        onClick={() => {
          close()
          navigate('/mail/templates')
        }}
      >
        템플릿 관리 ›
      </button>
    </>
  )
  return (
    <Select
      value={value}
      placeholder={emptyLabel}
      options={templates.map(t => ({ value: t.id, label: t.name }))}
      onChange={onChange}
      renderTop={renderTop}
      renderBottom={isTemplate ? undefined : renderBottom}
    />
  )
}
