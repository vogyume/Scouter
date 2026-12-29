export function ScoreInput({ value, max, onChange, disabled, label }) {
  const invalid = value !== '' && value != null && (Number(value) > max || Number(value) < 0)
  return (
    <input
      className={`score-input ${invalid ? 'invalid' : ''}`}
      inputMode="numeric"
      aria-label={label}
      aria-invalid={invalid || undefined}
      value={value ?? ''}
      disabled={disabled}
      onChange={e => {
        const v = e.target.value.replace(/[^0-9]/g, '')
        onChange(v === '' ? '' : Number(v))
      }}
    />
  )
}
