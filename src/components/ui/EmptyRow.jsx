// 표가 비었을 때의 안내 행
export function EmptyRow({ colSpan, children }) {
  return (
    <tr>
      <td colSpan={colSpan} className="t-empty">
        <div>{children}</div>
      </td>
    </tr>
  )
}
