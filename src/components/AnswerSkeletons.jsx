import { Skeleton } from './ui/index.js'

// 막대 폭은 시안의 예시 값. answer는 문단마다 줄 폭
const QUESTIONS = [
  {
    title: 470,
    answer: [
      [560, 500],
      [600, 420],
    ],
  },
  { title: 430, answer: [[590, 540], [380]] },
  { title: 390, answer: [[230]] },
]

export default function AnswerSkeletons() {
  return (
    <div className="col gap-48">
      {QUESTIONS.map(({ title, answer }) => (
        <div key={title} className="qa">
          <Skeleton width={24} height={24} />
          <div className="col gap-16 fill">
            <div className="h7">
              <Skeleton width={title} height={16} />
            </div>
            <div className="answer">
              {answer.map(lines => (
                <p key={lines[0]} className="col">
                  {lines.map(width => (
                    <span key={width}>
                      <Skeleton width={width} />
                    </span>
                  ))}
                </p>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
