// 누르면 변수를 넣는 칩. 편집기의 커서가 유지되도록 mousedown을 막는다
export default function VarChips({ vars, onPick }) {
  return vars.map(variable => (
    <button
      key={variable.name}
      className={`var-chip ${variable.per ? 'per' : ''}`}
      onMouseDown={e => e.preventDefault()}
      onClick={() => onPick(variable)}
    >
      {variable.name}
    </button>
  ))
}
