import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus, Trash2, X } from 'lucide-react'
import { useStore } from '../store.jsx'
import { STAGES } from '../data/mock.js'
import { Badge, Button, ChipTabs, IconButton, Segmented, Switch } from '../components/ui.jsx'

const SECS = [['target', '1. 타겟'], ['jd', '2. JD'], ['stages', '3. 전형 구성'], ['items', '4. 전형별 평가항목 · 질문'], ['sheet', '5. 평가표']]

function Field({ label, value, onChange }) {
  return <label className="field"><span className="label">{label}</span><textarea className="textarea" value={value} onChange={e => onChange(e.target.value)} /></label>
}

export default function Design() {
  const { state, update, toast } = useStore()
  const d = state.design
  const [sp] = useSearchParams()
  const [active, setActive] = useState('target')
  const [stage, setStage] = useState(STAGES.includes(sp.get('stage')) ? sp.get('stage') : '서류')
  const [preview, setPreview] = useState({})
  const refs = useRef({})
  const dirty = JSON.stringify(d) !== JSON.stringify(state.savedDesign)

  const set = fn => update(s => fn(s.design))
  const go = id => refs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  useEffect(() => { const s = sp.get('sec'); if (s) setTimeout(() => go(s), 50) }, [sp])
  useEffect(() => {
    const io = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) setActive(e.target.dataset.sec) }) }, { rootMargin: '-10% 0px -70% 0px' })
    Object.values(refs.current).forEach(el => el && io.observe(el))
    return () => io.disconnect()
  }, [])

  const save = () => {
    const now = new Date()
    const label = `${now.getMonth() + 1}월 ${now.getDate()}일(${'일월화수목금토'[now.getDay()]}) ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
    update(s => { s.design.version += 1; s.design.savedAt = label; s.savedDesign = structuredClone(s.design) })
    toast('평가 설계를 저장했어요')
  }
  const revert = () => { update(s => { s.design = structuredClone(s.savedDesign) }); toast('마지막 저장 상태로 되돌렸어요') }

  const items = d.items[stage] || []
  const enabledStages = STAGES.filter(s => d.stages[s])
  const sec = (id, title, children, right) => (
    <section key={id} ref={el => (refs.current[id] = el)} data-sec={id} className="panel pad-32 col gap-16 design-sec">
      <div className="row gap-8" style={{ padding: '0 4px' }}><span className="h7 fill">{title}</span>{right}</div>
      {children}
    </section>
  )

  return (
    <div className="page">
      <div className="page-header">
        <span className="h4">평가 설계</span>
        <span className="spacer" />
        <span className="b2 m c-subtle">{dirty ? '저장하지 않은 변경이 있어요' : `v${d.version} · 마지막 저장 ${d.savedAt}`}</span>
        <Button disabled={!dirty} onClick={revert}>되돌리기</Button>
        <Button variant="primary" disabled={!dirty} onClick={save}>저장</Button>
      </div>
      <div className="body-row design-row">
        <nav className="panel list-panel w200 toc">
          <div className="list-title"><span className="b1 bd">평가 설계</span></div>
          <div className="list-divider" />
          <div className="list-items">
            {SECS.map(([id, t]) => <button key={id} className={`list-item ${active === id ? 'sel' : ''}`} onClick={() => go(id)}>{t}</button>)}
          </div>
        </nav>
        <div className="col gap-16 fill">
          {sec('target', '1. 타겟', (
            <div className="grid2">
              <Field label="선발하고 싶은 사람" value={d.target.who} onChange={v => set(x => { x.target.who = v })} />
              <Field label="필요한 역량" value={d.target.skill} onChange={v => set(x => { x.target.skill = v })} />
              <Field label="기대하는 경험" value={d.target.exp} onChange={v => set(x => { x.target.exp = v })} />
              <Field label="태도" value={d.target.attitude} onChange={v => set(x => { x.target.attitude = v })} />
            </div>
          ))}
          {sec('jd', '2. JD', (
            <div className="grid2">
              <Field label="역할" value={d.jd.role} onChange={v => set(x => { x.jd.role = v })} />
              <Field label="주요 활동" value={d.jd.activity} onChange={v => set(x => { x.jd.activity = v })} />
              <Field label="지원 자격" value={d.jd.qualification} onChange={v => set(x => { x.jd.qualification = v })} />
              <Field label="우대 사항" value={d.jd.preferred} onChange={v => set(x => { x.jd.preferred = v })} />
            </div>
          ))}
          {sec('stages', '3. 전형 구성', (
            <div className="col gap-8">
              {STAGES.map((s, i) => (
                <div key={s} className="card row gap-12" style={{ padding: '12px 16px' }}>
                  <Badge className="num">{i + 1}</Badge>
                  <span className="b1 m fill">{s}</span>
                  <Switch on={d.stages[s]} disabled={i === 0} label={`${s} 전형`} onChange={v => set(x => { x.stages[s] = v })} />
                </div>
              ))}
            </div>
          ))}
          {sec('items', '4. 전형별 평가항목 · 질문', (
            <>
              <ChipTabs tabs={enabledStages} value={enabledStages.includes(stage) ? stage : '서류'} onChange={setStage} />
              <div className="col gap-12">
                {items.map((it, idx) => (
                  <div key={it.id} className="card col gap-16" style={{ padding: 16 }}>
                    <div className="row gap-8"><Badge className="num">{idx + 1}</Badge><span className="b2 sb fill">평가항목 {idx + 1}</span>
                      <IconButton label="평가항목 삭제" onClick={() => set(x => { x.items[stage].splice(idx, 1) })}><Trash2 size={16} /></IconButton></div>
                    <div className="row gap-16 item-fields" style={{ alignItems: 'flex-start' }}>
                      <label className="field" style={{ width: 320 }}><span className="label">항목 이름</span><input className="input" value={it.name} placeholder="예: 문제 정의 경험" onChange={e => set(x => { x.items[stage][idx].name = e.target.value })} /></label>
                      <label className="field fill"><span className="label">판단 기준</span><input className="input" value={it.criteria} placeholder="무엇을 보고 판단하나요?" onChange={e => set(x => { x.items[stage][idx].criteria = e.target.value })} /></label>
                    </div>
                    <div className="q-box">
                      <span className="cap m c-subtle">질문 {it.questions.length}개</span>
                      {it.questions.map((q, qi) => (
                        <div key={qi} className="row gap-8">
                          <span className="b2 sb c-subtle" style={{ width: 20 }}>Q{qi + 1}</span>
                          <input className="input fill" value={q} placeholder="질문을 입력하세요" onChange={e => set(x => { x.items[stage][idx].questions[qi] = e.target.value })} />
                          <IconButton label="질문 삭제" onClick={() => set(x => { x.items[stage][idx].questions.splice(qi, 1) })}><X size={16} /></IconButton>
                        </div>
                      ))}
                      <div><Button size="sm" variant="transparent" onClick={() => set(x => { x.items[stage][idx].questions.push('') })}><Plus size={14} />질문 추가</Button></div>
                    </div>
                  </div>
                ))}
                {items.length === 0 && <div className="empty">평가항목이 없어요. 오른쪽 위 [평가항목 추가]로 만들어 보세요.</div>}
              </div>
            </>
          ), <Button size="sm" onClick={() => set(x => { x.items[stage].push({ id: 'i' + Date.now(), name: '', criteria: '', questions: [] }) })}><Plus size={14} />평가항목 추가</Button>)}
          {sec('sheet', '5. 평가표', (
            <div className="col gap-24">
              <div className="field"><span className="label">점수 척도</span>
                <div><Segmented value={d.scale} options={[{ value: 3, label: '3점' }, { value: 5, label: '5점' }]} onChange={v => set(x => { x.scale = v })} /></div></div>
              <div className="col gap-12">
                <label className="row gap-8 b2 m"><Switch on={d.requireSummary} label="종합 의견 필수" onChange={v => set(x => { x.requireSummary = v })} />종합 의견 필수</label>
                <label className="row gap-8 b2 m"><Switch on={d.recommendation} label="추천 의견 받기" onChange={v => set(x => { x.recommendation = v })} />추천 의견(합격 · 보류 · 불합격) 받기</label>
              </div>
              <div className="field"><span className="label">미리보기 · {stage}</span>
                <div className="ptable">
                  {items.map(it => (
                    <div key={it.id} className="prow"><span className="pname">{it.name || '이름 없는 항목'}</span>
                      <div className="score-boxes">{Array.from({ length: d.scale }, (_, k) => k + 1).map(n => (
                        <button key={n} className={`score-box ${preview[it.id] === n ? 'sel' : ''}`} onClick={() => setPreview(p => ({ ...p, [it.id]: n }))}>{n}</button>))}</div>
                    </div>
                  ))}
                  {d.recommendation && (
                    <div className="prow"><span className="pname">추천 의견</span>
                      <div className="score-boxes">{['합격', '보류', '불합격'].map(n => <button key={n} className={`score-box ${preview.rec === n ? 'sel' : ''}`} onClick={() => setPreview(p => ({ ...p, rec: n }))}>{n}</button>)}</div></div>
                  )}
                  <div className="prow"><span className="pname">종합 의견{d.requireSummary && <span className="c-red"> *</span>}</span><input className="input fill" placeholder="종합 의견을 입력하세요" /></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
