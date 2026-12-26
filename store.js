// レシピはこの端末の IndexedDB に保存する。DB名と保存先の名前は、更新で変えないこと
const open = () => new Promise((ok, ng) => {
  const q = indexedDB.open('kondate', 1)
  q.onupgradeneeded = () => q.result.createObjectStore('recipes', { keyPath: 'id' })
  q.onsuccess = () => ok(q.result)
  q.onerror = () => ng(q.error)
})
async function run(mode, fn) {
  const db = await open()
  return new Promise((ok, ng) => {
    const t = db.transaction('recipes', mode)
    const q = fn(t.objectStore('recipes'))
    t.oncomplete = () => { db.close(); ok(q?.result) }
    t.onerror = t.onabort = () => { db.close(); ng(t.error) }
  })
}
export const mine = () => run('readonly', s => s.getAll())
export const save = list => run('readwrite', s => { list.forEach(r => s.put(r)) })
export const remove = id => run('readwrite', s => s.delete(id))

const clean = s => String(s ?? '').replace(/[<>"'&]/g, '')
const safe = r => ({ ...r, id: clean(r.id), name: clean(r.name), g: clean(r.g), role: clean(r.role), minutes: Number(r.minutes), ingredients: r.ingredients.map(clean), steps: r.steps.map(clean), tips: clean(r.tips), allergens: r.allergens.map(clean) })

// 付属のレシピに、端末で追加・修正した分を重ねる
export async function loadRecipes() {
  const all = new Map((await (await fetch('./recipes.json')).json()).map(r => [r.id, r]))
  try { for (const r of await mine()) all.set(r.id, safe(r)) } catch (e) { console.error(e) }
  return [...all.values()]
}

navigator.storage?.persist?.()
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js')
