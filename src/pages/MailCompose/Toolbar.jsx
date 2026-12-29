import { ChevronDown } from 'lucide-react'

// 글자 꾸미기 도구 (모양만)
export default function Toolbar() {
  return (
    <div className="toolbar">
      <span className="row gap-2">
        15px
        <ChevronDown size={14} />
      </span>
      <b>B</b>
      <i>I</i>
      <u>U</u>
      <s>S</s>
      <span>정렬</span>
      <span>이미지</span>
      <span className="spacer" />
      <span className="c-subtle">/ 입력하여 변수 넣기</span>
    </div>
  )
}
