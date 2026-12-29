import { newId } from '../lib/list.js'
import { dayKey, toISO } from '../lib/date.js'

// 메일 템플릿 · /mail-templates
export const templatesApi = update => ({
  // template: { name, subject, body, vars }. id가 있으면 수정, 없으면 새로 만든다
  save: (id, template) => update(s => {
    const next = { ...template, updatedAt: dayKey(new Date()) }
    if (id) Object.assign(s.templates.find(t => t.id === id), next)
    else s.templates.unshift({ id: newId('tp'), ...next })
  }),
  remove: id => update(s => { s.templates = s.templates.filter(x => x.id !== id) }),
})

// 메일 발송 · /mails
export const mailsApi = update => ({
  // mails: 변수를 채운 사람별 메일 [{ name, subject, body }]. at이 있으면 그 시각으로 예약한다
  send: (mails, at) => update(s => {
    s.sent.unshift({ id: newId('s'), subject: mails[0].subject, to: mails.map(m => m.name), status: at ? '예약' : '발송', at: (at || toISO(new Date())).replace('T', ' '), body: mails[0].body, mails })
  }),
  cancel: id => update(s => { s.sent = s.sent.filter(x => x.id !== id) }),
  resend: id => update(s => { s.sent.find(x => x.id === id).status = '발송' }),
})
