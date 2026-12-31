import PageTitle from '../../components/PageTitle.jsx'
import VarPanel from '../../components/VarPanel.jsx'
import { BackLink, Button, Skeleton } from '../../components/ui/index.js'
import { AUTO_VARS, VAR_TYPES } from '../../lib/mailVars.js'
import Toolbar from './Toolbar.jsx'
import VarChips from './VarChips.jsx'

// 막대 폭은 시안의 예시 값
const PARAGRAPHS = [[300], [190, 200, 230, 210, 240], [180]]
const FIELDS = [66, 70, 54, 40, 80]
const CUSTOM_VARS = [64, 66, 52, 36]

function MailVarSkeletons({ filled }) {
  return (
    <>
      <div className="row">
        <h2 className="h7 fill">변수 채우기</h2>
        <Button size="xs" disabled>
          변수 만들기
        </Button>
      </div>
      <div className="row gap-4 wrap">
        {['전체', ...VAR_TYPES].map((type, i) => (
          <button key={type} className={`btn xs pick ${i ? '' : 'on'}`}>
            {type}
          </button>
        ))}
      </div>
      {(filled ? FIELDS : [80]).map(width => (
        <div key={width} className="field">
          <span className="b2">
            <Skeleton width={width} />
          </span>
          <Skeleton height={32} radius="md" />
        </div>
      ))}
    </>
  )
}

function TemplateVarSkeletons({ filled }) {
  return (
    <>
      <VarPanel customs={[]} />
      <div className="col var-custom">
        <span className="cap m c-subtle pb-4">직접 입력 변수</span>
        {(filled ? CUSTOM_VARS : [80]).map(width => (
          <div key={width} className="var-row">
            <Skeleton width={16} height={16} />
            <Skeleton width={width} />
          </div>
        ))}
      </div>
    </>
  )
}

// filled: 템플릿 내용을 불러오는지. 빈 메일과 새 템플릿은 제목 · 본문이 빈칸이다
export default function MailComposeSkeleton({ isTemplate, filled }) {
  return (
    <div className="page mail-page">
      <div className="page-header flush gap-8">
        <PageTitle hidden title={isTemplate ? '템플릿 작성' : '메일 작성'} loading />
        <BackLink to={isTemplate ? '/mail/templates' : '/mail/sent'}>
          {isTemplate ? '템플릿 목록' : '발송 목록'}
        </BackLink>
        <span className="spacer" />
        {!isTemplate && (
          <>
            <Button size="md" disabled>
              템플릿으로 저장
            </Button>
            <Button size="md" disabled>
              테스트 발송
            </Button>
            <Button size="md" disabled>
              예약 발송
            </Button>
          </>
        )}
        <Button size="md" variant="primary" disabled>
          {isTemplate ? '템플릿 저장' : '발송하기'}
        </Button>
      </div>
      <div className="body-row stretch mail-row" inert>
        <section className="panel fill col mail-editor">
          <div className="editor-row">
            <span className="label">{isTemplate ? '복사해서 시작' : '템플릿'}</span>
            <div className="col fill">
              <Skeleton height={32} radius="md" />
            </div>
          </div>
          {isTemplate ? (
            <div className="editor-row">
              <span className="label">템플릿 이름</span>
              {filled ? (
                <span className="row b2 fill mail-name">
                  <Skeleton width={110} />
                </span>
              ) : (
                <input
                  className="b2 m fill mail-name"
                  aria-label="템플릿 이름"
                  placeholder="템플릿 이름을 입력하세요"
                />
              )}
            </div>
          ) : (
            <>
              <div className="editor-row">
                <span className="label">받는사람</span>
                <div className="row gap-6 fill wrap">
                  <Skeleton width={70} height={24} radius="md" />
                  <Skeleton width={70} height={24} radius="md" />
                </div>
              </div>
              <div className="editor-row">
                <span className="label">숨은참조</span>
                <div className="row gap-6 fill wrap">
                  <Skeleton width={60} height={24} radius="md" />
                  <Skeleton width={60} height={24} radius="md" />
                  <Skeleton width={60} height={24} radius="md" />
                </div>
              </div>
            </>
          )}
          <div className="editor-row">
            {filled ? (
              <div className="editor-subject">
                <Skeleton width={260} height={20} />
              </div>
            ) : (
              <div className="editor-subject h6 fill" data-placeholder="제목을 입력하세요" />
            )}
          </div>
          {!isTemplate && (
            <div className="row gap-4 b2 mail-view">
              <span className="c-subtle mr-8">보기</span>
              <button className="btn xs pick on">편집</button>
              <span className="btn xs">
                <Skeleton width={42} />
              </span>
              <span className="btn xs">
                <Skeleton width={42} />
              </span>
            </div>
          )}
          {filled ? (
            <div className="editor-body">
              {PARAGRAPHS.map(lines => (
                <div key={lines[0]} className="mail-skeleton">
                  {lines.map(width => (
                    <div key={width}>
                      <Skeleton width={width} />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ) : (
            <div className="editor-body" data-placeholder="본문을 입력하세요" />
          )}
          {!isTemplate && (
            <div className="row gap-6 wrap py-8">
              <span className="b2 c-muted mr-4">변수 넣기</span>
              <VarChips vars={AUTO_VARS} />
              {(filled ? CUSTOM_VARS : [92]).map(width => (
                <Skeleton key={width} width={width} height={24} />
              ))}
            </div>
          )}
          <Toolbar />
          <span className="cap c-subtle pt-8">클릭 또는 드래그로 파일 첨부</span>
        </section>
        <section className="panel side-panel gap-16">
          {isTemplate ? <TemplateVarSkeletons filled={filled} /> : <MailVarSkeletons filled={filled} />}
        </section>
      </div>
    </div>
  )
}
