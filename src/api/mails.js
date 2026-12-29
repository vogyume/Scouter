import { newId } from '../lib/list.js'
import { dayKey, toISO } from '../lib/date.js'

// /mail-templates
export const templatesApi = update => ({
  // id가 있으면 수정, 없으면 생성
  save: (id, template) =>
    update(state => {
      const next = { ...template, updatedAt: dayKey(new Date()) }
      if (id)
        Object.assign(
          state.templates.find(t => t.id === id),
          next,
        )
      else state.templates.unshift({ id: newId('tp'), ...next })
    }),
  remove: id =>
    update(state => {
      state.templates = state.templates.filter(x => x.id !== id)
    }),
})

// /mails
export const mailsApi = update => ({
  // mails: [{ name, subject, body }], at이 있으면 예약 발송
  send: (mails, at) =>
    update(state => {
      state.sent.unshift({
        id: newId('s'),
        subject: mails[0].subject,
        to: mails.map(m => m.name),
        status: at ? '예약' : '발송',
        at: (at || toISO(new Date())).replace('T', ' '),
        body: mails[0].body,
        mails,
      })
    }),
  cancel: id =>
    update(state => {
      state.sent = state.sent.filter(x => x.id !== id)
    }),
  resend: id =>
    update(state => {
      state.sent.find(x => x.id === id).status = '발송'
    }),
})
