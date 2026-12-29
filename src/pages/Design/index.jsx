import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { useStore } from '../../store/useStore.js'
import PageTitle from '../../components/PageTitle.jsx'
import { STAGES } from '../../constants/recruiting.js'
import { newId } from '../../lib/list.js'
import { Badge, Button, ChipTabs, Switch } from '../../components/ui/index.js'
import ScoreSheet from './ScoreSheet.jsx'
import StageItem from './StageItem.jsx'

const SECTIONS = {
  target: '1. 타겟',
  jd: '2. JD',
  stages: '3. 전형 구성',
  items: '4. 전형별 평가항목 · 질문',
  sheet: '5. 평가표',
}
const TARGET_FIELDS = { who: '선발하고 싶은 사람', skill: '필요한 역량', exp: '기대하는 경험', attitude: '태도' }
const JD_FIELDS = { role: '역할', activity: '주요 활동', qualification: '지원 자격', preferred: '우대 사항' }

function FieldGrid({ fields, values, onChange }) {
  return (
    <div className="grid2">
      {Object.entries(fields).map(([key, label]) => (
        <label key={key} className="field">
          <span className="label">{label}</span>
          <textarea className="textarea lg" value={values[key]} onChange={e => onChange(key, e.target.value)} />
        </label>
      ))}
    </div>
  )
}

export default function Design() {
  const { state, api, toast } = useStore()
  const design = state.design
  const edit = api.design.edit
  const dirty = JSON.stringify(design) !== JSON.stringify(state.savedDesign)

  const [searchParams] = useSearchParams()
  const [activeSection, setActiveSection] = useState('target')
  const [picked, setPicked] = useState(STAGES.includes(searchParams.get('stage')) ? searchParams.get('stage') : '서류')
  const enabledStages = STAGES.filter(s => design.stages[s])
  const stage = enabledStages.includes(picked) ? picked : '서류' // 보던 전형을 끄면 서류로
  const items = design.items[stage] || []

  const sectionRefs = useRef({})
  const scrollTo = id => sectionRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  useEffect(() => {
    const id = searchParams.get('sec')
    if (id) setTimeout(() => scrollTo(id), 50)
  }, [searchParams])

  // 보고 있는 구역을 목차에 표시
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) setActiveSection(entry.target.dataset.sec)
        })
      },
      { rootMargin: '-10% 0px -70% 0px' },
    )
    Object.values(sectionRefs.current).forEach(el => el && observer.observe(el))
    return () => observer.disconnect()
  }, [])

  const save = () => {
    api.design.save()
    toast('평가 설계를 저장했어요')
  }
  const revert = () => {
    api.design.revert()
    toast('마지막 저장 상태로 되돌렸어요')
  }
  const addItem = () =>
    edit(draft => {
      draft.items[stage].push({ id: newId('i'), name: '', criteria: '', questions: [] })
    })

  const renderSection = (id, content, action) => (
    <section
      ref={el => {
        sectionRefs.current[id] = el
      }}
      data-sec={id}
      className="panel pad-32 col gap-16 design-sec"
    >
      <div className="row gap-8 px-4">
        <h2 className="h7 fill">{SECTIONS[id]}</h2>
        {action}
      </div>
      {content}
    </section>
  )

  return (
    <div className="page">
      <div className="page-header">
        <PageTitle title="평가 설계" />
        <span className="spacer" />
        <span className="b2 m c-subtle">
          {dirty ? '저장하지 않은 변경이 있어요' : `v${design.version} · 마지막 저장 ${design.savedAt}`}
        </span>
        <Button disabled={!dirty} onClick={revert}>
          되돌리기
        </Button>
        <Button variant="primary" disabled={!dirty} onClick={save}>
          저장
        </Button>
      </div>
      <div className="body-row design-row">
        <nav className="panel list-panel w200 toc" aria-label="평가 설계 목차">
          <div className="list-title">
            <span className="b1 bd">평가 설계</span>
          </div>
          <div className="list-divider" />
          <div className="list-items">
            {Object.entries(SECTIONS).map(([id, title]) => (
              <button
                key={id}
                className={`list-item ${activeSection === id ? 'sel' : ''}`}
                aria-current={activeSection === id || undefined}
                onClick={() => scrollTo(id)}
              >
                {title}
              </button>
            ))}
          </div>
        </nav>
        <div className="col gap-16 fill">
          {renderSection(
            'target',
            <FieldGrid
              fields={TARGET_FIELDS}
              values={design.target}
              onChange={(key, value) =>
                edit(draft => {
                  draft.target[key] = value
                })
              }
            />,
          )}
          {renderSection(
            'jd',
            <FieldGrid
              fields={JD_FIELDS}
              values={design.jd}
              onChange={(key, value) =>
                edit(draft => {
                  draft.jd[key] = value
                })
              }
            />,
          )}
          {renderSection(
            'stages',
            <div className="col gap-8">
              {STAGES.map((name, i) => (
                <div key={name} className="card row gap-12 stage-row">
                  <Badge className="num">{i + 1}</Badge>
                  <span className="b1 m fill">{name}</span>
                  <Switch
                    on={design.stages[name]}
                    disabled={i === 0}
                    label={`${name} 전형`}
                    onChange={on =>
                      edit(draft => {
                        draft.stages[name] = on
                      })
                    }
                  />
                </div>
              ))}
            </div>,
          )}
          {renderSection(
            'items',
            <>
              <ChipTabs label="전형" tabs={enabledStages} value={stage} onChange={setPicked} />
              <div className="col gap-12">
                {items.map((item, i) => (
                  <StageItem
                    key={item.id}
                    item={item}
                    index={i}
                    onEdit={fn => edit(draft => fn(draft.items[stage][i]))}
                    onRemove={() =>
                      edit(draft => {
                        draft.items[stage].splice(i, 1)
                      })
                    }
                  />
                ))}
                {items.length === 0 && (
                  <div className="empty">평가항목이 없어요. 오른쪽 위 [평가항목 추가]로 만들어 보세요.</div>
                )}
              </div>
            </>,
            <Button size="sm" onClick={addItem}>
              <Plus size={14} />
              평가항목 추가
            </Button>,
          )}
          {renderSection('sheet', <ScoreSheet design={design} stage={stage} items={items} onEdit={edit} />)}
        </div>
      </div>
    </div>
  )
}
