import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { useLoading } from '../../store/useLoading.js'
import { useStore } from '../../store/useStore.js'
import PageTitle from '../../components/PageTitle.jsx'
import { STAGES } from '../../constants/recruiting.js'
import { newId } from '../../lib/list.js'
import { Badge, Button, ChipTabs, Switch } from '../../components/ui/index.js'
import DesignSkeleton from './DesignSkeleton.jsx'
import ScoreSheet from './ScoreSheet.jsx'
import Section from './Section.jsx'
import StageItem from './StageItem.jsx'
import Toc from './Toc.jsx'
import { JD_FIELDS, TARGET_FIELDS } from './sections.js'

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

function Design() {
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
    <Section
      id={id}
      action={action}
      ref={el => {
        sectionRefs.current[id] = el
      }}
    >
      {content}
    </Section>
  )

  return (
    <div className="page">
      <div className="page-header">
        <PageTitle title="평가 설계" />
        <span className="spacer" />
        <span className="b2 m c-subtle">
          {dirty ? '저장하지 않은 변경이 있어요' : `v${design.version} · 마지막 저장 ${design.savedAt}`}
        </span>
        <Button size="md" disabled={!dirty} onClick={revert}>
          되돌리기
        </Button>
        <Button size="md" variant="primary" disabled={!dirty} onClick={save}>
          저장
        </Button>
      </div>
      <div className="body-row design-row">
        <Toc active={activeSection} onPick={scrollTo} />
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

export default function DesignPage() {
  return useLoading() ? <DesignSkeleton /> : <Design />
}
