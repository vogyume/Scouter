import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useStore } from '../store.jsx'
import { BackLink, Button, ScoreInput } from '../components/ui.jsx'
import QuestionCard from '../components/QuestionCard.jsx'
import SortableList from '../components/SortableList.jsx'
import { CURRENT_SEMESTER } from '../data/mock.js'
import { MIN_CULTURE, isClosed } from '../lib/interview.js'
import { InfoBar } from './DocEval.jsx'

const SCORE_KEYS = { culture: '컬처핏 질문', part: '파트 공통 질문', personal: '개인 질문' }

// HR이 어드민에서 등록해 여기서는 볼 수만 있는 항목
const HR_SECTIONS = ['pre', 'intro', 'outro', 'end']

export default function CommonQuestions() {
  const { state, update, toast } = useStore()
  const [sel, setSel] = useState('part')
  const sections = state.sections
  const sec = sections.find(s => s.key === sel)
  const sc = state.scoring
  const sum = sc.culture + sc.part + sc.personal
  const picked = sections.find(s => s.key === 'culture').questions.filter(q => q.on).length
  const short = picked < MIN_CULTURE
  const fixed = HR_SECTIONS.includes(sel)
  const used = sec.questions.filter(q => sel !== 'culture' || q.on).reduce((s, q) => s + (Number(q.max) || 0), 0)
  const budget = sel === 'culture' ? sc.culture : sel === 'part' ? sc.part : null
  const setSec = fn => update(s => fn(s.sections.find(x => x.key === sel)))
  // 모든 면접이 끝나면 보기 전용. 그 전에는 고칠 수 있고, 끝난 면접에는 당시 질문지가 남는다
  const people = state.applicants.filter(a => a.status.면접)
  const closed = people.filter(a => isClosed(state, a)).length
  const locked = people.length > 0 && closed === people.length
  const count = s => s.key === 'personal' ? '—' : s.key === 'part' ? '파트별' : ['pre', 'end'].includes(s.key) ? '' : s.key === 'culture' ? `${picked}개` : s.questions.length ? `${s.questions.length}개` : ''

  return (
    <div className="page">
      <div className="page-header" style={{ paddingRight: 0 }}>
        <BackLink to="/applicants?tab=면접">지원자 목록</BackLink>
        <span className="spacer" />
        <InfoBar items={[['기수', CURRENT_SEMESTER]]} />
      </div>
      <div className="body-row stretch eval-row">
        <section className="panel list-panel w200">
          <div className="list-title"><span className="b1 bd">면접 순서</span></div>
          <div className="list-divider" />
          <div className="list-items">
            {sections.map(s => <button key={s.key} className={`list-item ${s.key === sel ? 'sel' : ''}`} onClick={() => setSel(s.key)}>{s.name}<small>{count(s)}</small></button>)}
          </div>
        </section>
        <section className="panel fill col gap-16 main-panel">
          <div className="row gap-8" style={{ padding: '0 4px' }}>
            <span className="h7 fill">{sel === 'part' ? '공통 질문 설계' : sec.name}</span>
            {budget != null && <span className={`b2 m ${used > budget || (sel === 'culture' && short) ? 'c-red' : 'c-violet'}`}>{sel === 'culture' && `선택 ${picked} / ${sec.questions.length}개 · `}배점 {used} / {budget}점</span>}
          </div>
          {fixed && <span className="b2 c-subtle" style={{ padding: '0 4px' }}>HR이 어드민에서 등록한 내용입니다.</span>}
          {sel === 'culture' && <span className="b2 c-subtle" style={{ padding: '0 4px' }}>{sec.questions.length}개의 후보 중 {MIN_CULTURE}개 이상을 선택해 주세요.</span>}
          {closed > 0 && !fixed && <span className="b2 c-subtle" style={{ padding: '0 4px' }}>{locked ? '모든 면접이 끝나 질문지는 볼 수만 있어요.' : `이미 끝난 면접 ${closed}건에는 바꾼 내용이 적용되지 않아요.`}</span>}
          {sel === 'personal' ? (
            <div className="empty">지원자 개인 질문은 지원자별 [질문지 설계]에서 만들어요.</div>
          ) : fixed ? (
            <div className="col gap-12">
              {sec.questions.map(q => q.script
                ? <div key={q.id} className="card hr-card script">{q.body}</div>
                : <div key={q.id} className="card hr-card">{q.text}</div>)}
            </div>
          ) : sel === 'culture' ? (
            <div className="col gap-12">
              {sec.questions.map((q, i) => (
                <div key={q.id} className={`card pick-card ${q.on ? 'on' : ''}`}>
                  <div className="row gap-12">
                    <label className="row gap-12 fill pick-label">
                      <input type="checkbox" checked={!!q.on} disabled={locked} onChange={e => setSec(s => { s.questions[i].on = e.target.checked })} />
                      <span>{q.text}</span>
                    </label>
                    <span className="row gap-8 b2 c-muted" style={{ flex: 'none' }}><ScoreInput value={q.on ? q.max : 0} max={100} disabled={locked || !q.on} onChange={v => setSec(s => { s.questions[i].max = v })} />점</span>
                  </div>
                  <div className="row gap-4" style={{ flexWrap: 'wrap' }}>{(q.tags || []).map(t => <span key={t} className="tag">{t}</span>)}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="col gap-12">
              <SortableList items={sec.questions} canDrag={() => !locked}
                onMove={(a, b) => setSec(s => { const [x] = s.questions.splice(a, 1); s.questions.splice(b, 0, x) })}
                render={(q, i, d) => (
                  <QuestionCard q={q} readOnly={locked} handle={d.handle} dragging={d.dragging}
                    onChange={n => setSec(s => { s.questions[i] = n })} onRemove={locked ? undefined : () => setSec(s => { s.questions.splice(i, 1) })} />
                )} />
              {!locked && (
                <Button block onClick={() => setSec(s => { s.questions.push({ id: 'cq' + Date.now(), text: '', max: 0, follow: [], tags: [] }) })}>
                  <Plus size={14} />디자인 공통 질문 추가
                </Button>
              )}
            </div>
          )}
        </section>
        <section className="panel side-panel" style={{ gap: 24 }}>
          <div className="col gap-16">
            <span className="h7" style={{ padding: '0 4px' }}>배점 설정</span>
            <div className="col" style={{ background: 'var(--bg-table)', borderRadius: 'var(--r-md)', padding: '4px 16px' }}>
              {Object.entries(SCORE_KEYS).map(([k, label]) => (
                <div key={k} className="row b2" style={{ height: 48 }}><span className="fill m">{label}</span>
                  <span className="row gap-6 c-subtle"><ScoreInput value={sc[k]} max={100} disabled={locked} onChange={v => update(s => { s.scoring[k] = Number(v) || 0 })} />점</span></div>
              ))}
              <div style={{ height: 1, background: 'var(--line)', margin: '4px 0' }} />
              <div className="row b2" style={{ height: 48 }}><span className="fill sb">총점</span><b className={sum === 100 ? 'c-violet' : 'c-red'}>{sum} / 100점</b></div>
              <div className="row b2" style={{ height: 48 }}><span className="fill sb">합격 기준</span>
                <span className="row gap-6 c-subtle"><ScoreInput value={sc.pass} max={100} disabled={locked} onChange={v => update(s => { s.scoring.pass = Number(v) || 0 })} />점 이상</span></div>
            </div>
            {sum !== 100 && <span className="cap c-red">총점이 100점이 되도록 맞춰주세요.</span>}
          </div>
          <div className="sticky-bottom col gap-12">
            {short && !locked && <span className="b2 c-red" style={{ textAlign: 'center' }}>컬처핏 질문을 {MIN_CULTURE}개 이상 선택해 주세요.</span>}
            <Button block variant="primary" disabled={locked || sum !== 100 || short} onClick={() => toast('공통 질문과 배점을 저장했어요')}>저장</Button></div>
        </section>
      </div>
    </div>
  )
}
