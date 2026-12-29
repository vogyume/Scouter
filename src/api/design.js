import { savedLabel } from '../lib/date.js'

// PUT /evaluation-design · edit은 임시본만 고치고 save에서 확정한다
export const designApi = update => ({
  edit: fn => update(state => fn(state.design)),
  save: () =>
    update(state => {
      state.design.version += 1
      state.design.savedAt = savedLabel(new Date())
      state.savedDesign = structuredClone(state.design)
    }),
  revert: () =>
    update(state => {
      state.design = structuredClone(state.savedDesign)
    }),
})
