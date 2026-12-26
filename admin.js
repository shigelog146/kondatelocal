import { mine, save, remove, loadRecipes } from './store.js'
const $ = i => document.getElementById(i)
const say = t => { $('msg').textContent = t }
const boxes = [...document.querySelectorAll('.al')]
const lines = i => $(i).value.split('\n').map(s => s.trim()).filter(Boolean)
const words = { 卵: /卵|マヨネーズ/, 乳: /牛乳|バター|チーズ|ヨーグルト|生クリーム|ルウ|コンソメ/, 小麦: /醤油|しょうゆ|小麦|薄力粉|パン|うどん|パスタ|スパゲッティ|中華麺|中華生麺|ルウ/ }
let editing = null

function fill(r) {
  editing = r?.id ?? null
  for (const k of ['name', 'minutes', 'tips']) $(k).value = r?.[k] ?? ''
  $('g').value = r?.g ?? '和'; $('role').value = r?.role ?? '主菜'
  $('ingredients').value = r?.ingredients.join('\n') ?? ''
  $('steps').value = r?.steps.join('\n') ?? ''
  $('tested').checked = r?.tested ?? false
  $('en_name').value = r?.en_name ?? ''
  for (const k of ['en_ingredients', 'en_steps']) $(k).value = r?.[k]?.join('\n') ?? ''
  boxes.forEach(b => { b.checked = r?.allergens.includes(b.value) ?? false })
}

async function list() {
  const own = new Set((await mine()).map(r => r.id))
  const all = await loadRecipes()
  $('list').replaceChildren(...all.reverse().map(r => {
    const p = document.createElement('p')
    const added = r.id.startsWith('U')
    p.append(r.name + (added ? '(追加) ' : own.has(r.id) ? '(修正済み) ' : ' '))
    const e = document.createElement('button'); e.textContent = '編集'; e.onclick = () => { fill(r); scrollTo(0, 0) }
    p.append(e)
    if (own.has(r.id)) {
      const d = document.createElement('button'); d.textContent = added ? '削除' : '元に戻す'
      d.onclick = async () => {
        if (!confirm(r.name + ':' + d.textContent + '。よろしいですか?')) return
        await remove(r.id); fill(); list()
      }
      p.append(d)
    }
    return p
  }))
}

$('new').onclick = () => { fill(); say('') }
$('go').onclick = async () => {
  const ingredients = lines('ingredients').map(s => s.normalize('NFKC').replace(/\s/g, ''))
  const steps = lines('steps')
  const name = $('name').value.trim(), minutes = Number($('minutes').value)
  if (!name || !minutes || !ingredients.length || !steps.length) return say('料理名、時間、材料、作り方を入力してください')
  const text = ingredients.join(' ')
  const allergens = boxes.filter(b => b.checked || words[b.value].test(text)).map(b => b.value)
  const row = { id: editing ?? 'U' + Date.now(), name, minutes, ingredients, steps, allergens, g: $('g').value, role: $('role').value, tips: $('tips').value, tested: $('tested').checked, en_name: $('en_name').value.trim(), en_ingredients: lines('en_ingredients'), en_steps: lines('en_steps') }
  try { await save([row]) } catch (e) { return say('保存に失敗しました:' + e.message) }
  fill(); say('保存しました'); list()
}
$('exp').onclick = async () => {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([JSON.stringify(await mine(), null, 1)], { type: 'application/json' }))
  a.download = 'kondate-backup.json'
  a.click()
}
$('imp').onchange = async () => {
  try {
    const data = JSON.parse(await $('imp').files[0].text())
    const ok = r => r.id && r.name && Array.isArray(r.ingredients) && Array.isArray(r.steps) && Array.isArray(r.allergens)
    if (!Array.isArray(data) || !data.every(ok)) throw new Error('形式が違います')
    await save(data); say(data.length + '件を読み込みました'); list()
  } catch (e) { say('読み込めません:' + e.message) }
  $('imp').value = ''
}
list()
if (location.hash === '#dashi') $('role').value = 'だし・たれ'
