import { useState } from 'react'
import { Segmented, Switch } from '../../components/ui/index.js'

const SCALES = [
  { value: 3, label: '3점' },
  { value: 5, label: '5점' },
]

function ScoreRow({ name, options, value, onChange }) {
  return (
    <div className="prow">
      <span className="pname">{name}</span>
      <div className="score-boxes">
        {options.map(option => (
          <button
            key={option}
            className={`score-box ${value === option ? 'sel' : ''}`}
            aria-pressed={value === option}
            onClick={() => onChange(option)}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function ScoreSheet({ design, stage, items, onEdit }) {
  const [preview, setPreview] = useState({})
  const setScore = (key, value) => setPreview(prev => ({ ...prev, [key]: value }))
  const scores = Array.from({ length: design.scale }, (_, i) => i + 1)
  return (
    <div className="col gap-24">
      <div className="field">
        <span className="label">점수 척도</span>
        <div>
          <Segmented
            label="점수 척도"
            value={design.scale}
            options={SCALES}
            onChange={scale =>
              onEdit(draft => {
                draft.scale = scale
              })
            }
          />
        </div>
      </div>
      <div className="col gap-12">
        <label className="row gap-8 b2 m">
          <Switch
            on={design.requireSummary}
            label="종합 의견 필수"
            onChange={on =>
              onEdit(draft => {
                draft.requireSummary = on
              })
            }
          />
          종합 의견 필수
        </label>
        <label className="row gap-8 b2 m">
          <Switch
            on={design.recommendation}
            label="추천 의견 받기"
            onChange={on =>
              onEdit(draft => {
                draft.recommendation = on
              })
            }
          />
          추천 의견(합격 · 보류 · 불합격) 받기
        </label>
      </div>
      <div className="field">
        <span className="label">미리보기 · {stage}</span>
        <div className="ptable">
          {items.map(item => (
            <ScoreRow
              key={item.id}
              name={item.name || '이름 없는 항목'}
              options={scores}
              value={preview[item.id]}
              onChange={score => setScore(item.id, score)}
            />
          ))}
          {design.recommendation && (
            <ScoreRow
              name="추천 의견"
              options={['합격', '보류', '불합격']}
              value={preview.rec}
              onChange={result => setScore('rec', result)}
            />
          )}
          <div className="prow">
            <span className="pname">종합 의견{design.requireSummary && <span className="c-red"> *</span>}</span>
            <input className="input fill" aria-label="종합 의견" placeholder="종합 의견을 입력하세요" />
          </div>
        </div>
      </div>
    </div>
  )
}
