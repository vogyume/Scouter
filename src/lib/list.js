// 넘겨받은 배열을 직접 수정한다
export const newId = prefix => prefix + Date.now()
export const moveItem = (list, from, to) => {
  const [x] = list.splice(from, 1)
  list.splice(to, 0, x)
}
export const replaceById = (list, item) => {
  list[list.findIndex(x => x.id === item.id)] = item
}
export const removeById = (list, id) => {
  list.splice(
    list.findIndex(x => x.id === id),
    1,
  )
}
