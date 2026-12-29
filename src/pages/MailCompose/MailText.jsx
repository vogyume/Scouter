// 미리보기 글: 변수 자리에 값을 넣어 보여주고, 값이 없으면 '채우기' 칩을 보여준다
export default function MailText({ text, vars, valueOf }) {
  return text.split(/(\{[^{}\n]+\})/g).map((seg, k) => {
    const v = vars.find(x => seg === `{${x.name}}`)
    if (!v) return <span key={k}>{seg}</span>
    const value = valueOf(v)
    if (!value) return <span key={k} className={`var-chip ${v.per ? 'per' : ''}`}>채우기: {v.name}</span>
    return v.type === '링크' && /^https?:\/\//.test(value) ? <a key={k} className="mail-link" href={value} target="_blank" rel="noreferrer">{v.name}</a> : <span key={k}>{value}</span>
  })
}
