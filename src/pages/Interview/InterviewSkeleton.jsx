import PageTitle from '../../components/PageTitle.jsx'
import InfoBar from '../../components/InfoBar.jsx'
import { BackLink, Button, Skeleton } from '../../components/ui/index.js'

// 막대 폭은 시안의 예시 값. questions는 질문마다 줄 폭
const INFO = { 이름: 43, '심사 상태': 51, 학번: 64, 학과: 57, '현재 학기': 62, 출생년도: 39, 지원일: 77 }
const SECTIONS = [
  { name: '사전 안내 멘트', questions: [[174]] },
  { name: '인트로 필수 질문', questions: [[226, 124]] },
  {
    name: '컬처핏 질문',
    questions: [
      [206, 168],
      [220, 138],
    ],
  },
  { name: '파트 공통 질문', questions: [[214, 150]] },
  {
    name: '지원자 개인 질문',
    questions: [
      [226, 124],
      [206, 168],
    ],
  },
  { name: '아웃트로 필수 질문', questions: [[180], [174], [226, 124]] },
  { name: '면접 마무리 멘트', questions: [[180]] },
]
const TAGS = [48, 83, 68]
const MEMOS = [
  { who: 118, text: 430 },
  { who: 84, text: 360 },
]
const MESSAGES = [{ height: 35 }, { height: 54 }, { height: 35, mine: true }]

export default function InterviewSkeleton() {
  return (
    <div className="page">
      <div className="page-header flush">
        <PageTitle hidden title="면접" loading />
        <BackLink to="/applicants?tab=면접">지원자 목록</BackLink>
        <span className="spacer" />
        <InfoBar
          items={Object.entries(INFO).map(([label, width]) => [
            label,
            <Skeleton key={label} width={width} height={label === '심사 상태' ? 20 : 14} />,
          ])}
        />
      </div>
      <div className="body-row stretch iv-row" inert>
        <div className="panel col gap-4 iv-rail">
          <button className="b2 sb on">질문지</button>
          <button className="b2 m">지원서</button>
        </div>
        <section className="panel col iv-list">
          <div className="row iv-list-head">
            <h2 className="h7 fill">면접 질문지</h2>
            <Button size="sm" variant="transparent">
              질문지 수정
            </Button>
          </div>
          <div className="timeline tl-scroll">
            {SECTIONS.map(({ name, questions }) => (
              <div key={name} className="tl-group">
                <h3 className="tl-sec">{name}</h3>
                {questions.map((lines, i) => (
                  <div key={i} className="tl-q">
                    <span className="col fill">
                      {lines.map(width => (
                        <span key={width}>
                          <Skeleton width={width} />
                        </span>
                      ))}
                    </span>
                    <Skeleton width={43} height={20} />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </section>
        <section className="panel col fill">
          <div className="col gap-16 iv-question">
            <div className="col gap-12">
              <span className="b2">
                <Skeleton width={60} />
              </span>
              <div className="h6">
                <Skeleton width={520} height={20} />
              </div>
            </div>
            <div className="col gap-12">
              <div className="row gap-8">
                <span className="cap m c-muted q-info">요구조건</span>
                <div className="row gap-6 fill wrap">
                  {TAGS.map(width => (
                    <Skeleton key={width} width={width} height={24} />
                  ))}
                </div>
              </div>
              <div className="row gap-8">
                <span className="cap m c-muted q-info">질문자</span>
                <Skeleton width={120} height={24} />
              </div>
            </div>
          </div>
          <div className="col gap-16 fill iv-memo">
            <h2 className="h7">메모</h2>
            <div className="col gap-24 memo-plain">
              {MEMOS.map(({ who, text }) => (
                <div key={who} className="comment">
                  <div className="memo-head">
                    <Skeleton width={who} />
                  </div>
                  <div className="text">
                    <Skeleton width={text} />
                  </div>
                </div>
              ))}
              <textarea className="textarea memo-input" rows={1} placeholder="메모를 남겨주세요" />
            </div>
          </div>
          <div className="row iv-move">
            <Button disabled>이전 질문</Button>
            <span className="spacer" />
            <Button variant="subprimary" disabled>
              다음 질문
            </Button>
          </div>
        </section>
        <section className="panel pad-24 col gap-24 iv-side">
          <div className="chat">
            <h2 className="h7 px-2">면접관 채팅</h2>
            <div className="chat-list">
              {MESSAGES.map(({ height, mine }, i) => (
                <div key={i} className={`chat-msg ${mine ? 'mine' : ''}`}>
                  <span className="chat-who">
                    <Skeleton width={mine ? 88 : 68} height={12} />
                  </span>
                  <Skeleton height={height} radius="md" />
                </div>
              ))}
            </div>
            <textarea className="textarea memo-input" rows={1} placeholder="메시지를 입력하고 Enter로 전송" />
          </div>
        </section>
      </div>
    </div>
  )
}
