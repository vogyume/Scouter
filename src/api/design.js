import { savedLabel } from '../lib/date.js'

// 평가 설계. edit은 화면에서 쓰는 임시본만 고치고, 서버로 보낼 곳은 save다 · PUT /evaluation-design
export const designApi = update => ({
  edit: fn => update(s => fn(s.design)),
  save: () => update(s => { s.design.version += 1; s.design.savedAt = savedLabel(new Date()); s.savedDesign = structuredClone(s.design) }),
  revert: () => update(s => { s.design = structuredClone(s.savedDesign) }),
})
