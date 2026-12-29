// 변수에 값을 채운 미리보기. 값이 없으면 '채우기' 칩
export default function MailText({ text, vars, valueOf }) {
  return text.split(/(\{[^{}\n]+\})/g).map((segment, k) => {
    const variable = vars.find(x => segment === `{${x.name}}`)
    if (!variable) return <span key={k}>{segment}</span>
    const value = valueOf(variable)
    if (!value)
      return (
        <span key={k} className={`var-chip ${variable.per ? 'per' : ''}`}>
          채우기: {variable.name}
        </span>
      )
    return variable.type === '링크' && /^https?:\/\//.test(value) ? (
      <a key={k} className="mail-link" href={value} target="_blank" rel="noreferrer">
        {variable.name}
      </a>
    ) : (
      <span key={k}>{value}</span>
    )
  })
}
