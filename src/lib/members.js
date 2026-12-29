export const memberName = (members, id) => members.find(m => m.id === id)?.name ?? '—'
