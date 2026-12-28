import { matches, comparePrice } from './model.ts'
const el = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!
const all = (selector: string) => Array.from(document.querySelectorAll<HTMLElement>(selector))
const dialog = (id: string) => el<HTMLDialogElement>('#' + id)
const field = (id: string) => el<HTMLInputElement>('#' + id)
function notify(text: string) {
  const msg = el('#message')
  msg.innerText = text
  setTimeout(() => {
    if (msg.innerText === text) msg.innerText = ''
  }, 2700)
}
for (const b of all('[data-open]')) b.onclick = () => dialog(b.dataset.open!).showModal()
for (const b of all('[data-close]')) b.onclick = () => b.closest('dialog')!.close()
for (const d of document.querySelectorAll('dialog'))
  d.onclick = (e) => {
    const r = d.getBoundingClientRect()
    if (
      e.target === d &&
      (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
    )
      d.close()
  }
function read(key: string): string[] {
  try {
    const data = JSON.parse(localStorage.getItem('as-' + key) || '[]')
    return Array.isArray(data) ? data.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}
function save(key: string, values: Set<string>) {
  try {
    localStorage.setItem('as-' + key, JSON.stringify([...values]))
  } catch {
    notify('Tarayıcıda depolama kapalı. Seçimler yalnızca bu sayfada kalır.')
  }
}
let favorites = new Set(read('fav'))
let compared = new Set(read('compare'))
function sync() {
  for (const button of all('[data-fav]')) {
    const on = favorites.has(button.dataset.fav!)
    button.setAttribute('aria-pressed', String(on))
    button.setAttribute(
      'aria-label',
      (on ? 'Favorilerden çıkar' : 'Favorilere ekle') +
        ' · ' +
        button.getAttribute('aria-label')!.split(' · ').pop(),
    )
  }
  const dot = el('#favorites span')
  dot.hidden = !favorites.size
  dot.textContent = String(favorites.size)
  for (const b of all('[data-compare]')) {
    const on = compared.has(b.dataset.compare!)
    b.setAttribute('aria-pressed', String(on))
    b.querySelector('span')!.textContent = on ? 'Karşılaştırmadan çıkar' : 'Karşılaştır'
  }
  el('#tray').hidden = !compared.size
  el('#showCompare').textContent = 'Karşılaştır (' + compared.size + ')'
}
function toggle(set: Set<string>, id: string) {
  if (set.has(id)) set.delete(id)
  else set.add(id)
}
for (const b of all('[data-fav]'))
  b.onclick = () => {
    toggle(favorites, b.dataset.fav!)
    save('fav', favorites)
    sync()
    if (el('.listing')?.dataset.saved === 'true') filter()
  }
for (const b of all('[data-compare]'))
  b.onclick = () => {
    toggle(compared, b.dataset.compare!)
    save('compare', compared)
    sync()
  }
el('#clearCompare').onclick = () => {
  compared.clear()
  save('compare', compared)
  sync()
}
type Column = {
  id: string
  path: string
  image: string
  name: string
  terms: string
  facts: Record<string, string>
}
// The search panel and comparison table share one same-origin, on-demand index.
let index: Promise<Column[]> | undefined
function loadIndex() {
  index ??= fetch('/compare.json')
    .then(async (r) => {
      if (!r.ok) throw Error('Katalog yüklenemedi')
      return (await r.json()) as Column[]
    })
    .catch((e) => {
      index = undefined
      throw e
    })
  return index
}
const query = el<HTMLInputElement>('#search input')
query.oninput = async () => {
  const q = query.value.trim()
  const results = el('#matches')
  const status = el('#match-count')
  results.replaceChildren()
  status.textContent = ''
  if (!q) return
  try {
    const products = await loadIndex()
    if (query.value.trim() !== q) return
    const found = products.filter((p) => matches(p.terms, q))
    results.replaceChildren()
    status.textContent = found.length
      ? found.length + ' ürün bulundu'
      : 'Eşleşen ürün bulunamadı. Başka bir sözcük deneyin.'
    for (const p of found.slice(0, 4)) {
      const a = document.createElement('a')
      const img = new Image()
      img.src = p.image
      img.alt = ''
      a.href = p.path
      a.append(img, p.name)
      results.append(a)
    }
    if (found.length > 4) {
      const more = document.createElement('a')
      more.href = '/urunler/?' + new URLSearchParams({ q })
      more.textContent = 'Tüm sonuçları gör'
      results.append(more)
    }
  } catch {
    if (query.value.trim() === q)
      status.textContent = 'Öneriler yüklenemedi. Aramak için Enter tuşuna basın.'
  }
}
el('#showCompare').onclick = async () => {
  try {
    const data = await loadIndex()
    const selected = data.filter((p) => compared.has(p.id))
    const container = el('#columns')
    container.replaceChildren()
    const keys = new Set(selected.flatMap((p) => Object.keys(p.facts)))
    const table = document.createElement('table')
    const top = table.insertRow()
    top.insertCell().textContent = 'Ürün'
    for (const p of selected) {
      const a = document.createElement('a')
      a.href = p.path
      const img = new Image()
      img.alt = ''
      img.src = p.image
      a.append(img, p.name)
      top.insertCell().append(a)
    }
    for (const k of keys) {
      const row = table.insertRow()
      const th = document.createElement('th')
      th.scope = 'row'
      th.textContent = k
      row.append(th)
      for (const p of selected) row.insertCell().textContent = p.facts[k] || '—'
    }
    if (selected.length) container.append(table)
    if (selected.length < 2) {
      const a = document.createElement('a')
      a.className = 'more'
      a.href = '/urunler/'
      a.textContent = 'Karşılaştırmak için başka bir ürün seçin →'
      container.append(a)
    }
    dialog('comparison').showModal()
  } catch {
    notify('Karşılaştırma yüklenemedi. Tekrar deneyin.')
  }
}
const cards = all('.listing article')
const params = new URLSearchParams(location.search)
function filter() {
  const q = field('query').value,
    category = field('category').value,
    sort = field('sort').value
  const saved = el('.listing').dataset.saved === 'true'
  const visible = cards.filter((card) => {
    const d = card.dataset
    card.hidden =
      (saved && !favorites.has(d.item!)) ||
      !!(category && d.category !== category) ||
      !matches(d.terms!, q)
    return !card.hidden
  })
  visible.sort((a, b) =>
    comparePrice(Number(a.dataset.price) || null, Number(b.dataset.price) || null, sort),
  )
  const grid = el('.listing .grid')
  const ordered = Array.from(grid.children).filter((c) => !(c as HTMLElement).hidden)
  if (visible.some((c, i) => ordered[i] !== c)) grid.append(...visible)
  el('.count span').textContent = visible.length + ' ürün'
  el('.empty').hidden = visible.length > 0
  el('#reset').hidden = !(q || category || sort)
  const blank = saved && !cards.some((c) => favorites.has(c.dataset.item!))
  el('.empty h2').textContent = blank
    ? 'Favorileriniz henüz boş'
    : category && !q
      ? 'Bu kategoride henüz ürün yok'
      : 'Eşleşen ürün bulunamadı'
  el('.empty p').textContent = blank
    ? 'Beğendiğiniz takıları kalbe dokunarak burada saklayın.'
    : 'Başka bir kategori seçin veya aramanızı değiştirin.'
  const next = new URLSearchParams()
  if (q) next.set('q', q)
  if (category) next.set('kategori', category)
  if (sort) next.set('sira', sort)
  history.replaceState(null, '', location.pathname + (next.size ? '?' + next : ''))
}
if (el('.listing')) {
  for (const [id, key] of [
    ['query', 'q'],
    ['category', 'kategori'],
    ['sort', 'sira'],
  ]) {
    field(id).value = params.get(key) || ''
    field(id).oninput = filter
  }
  el('#reset').onclick = () => {
    for (const key of ['query', 'category', 'sort']) field(key).value = ''
    filter()
    field('query').focus()
  }
  filter()
}
function refresh() {
  favorites = new Set(read('fav'))
  compared = new Set(read('compare'))
  sync()
  if (el('.listing')) filter()
}
sync()
window.addEventListener('storage', refresh)
window.addEventListener('pageshow', (e) => {
  if (e.persisted) refresh()
})
function swipe(surface: HTMLElement, go: (step: number) => void) {
  let start: number[] = []
  surface.addEventListener(
    'touchstart',
    (e) => {
      start = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : []
    },
    { passive: true },
  )
  surface.addEventListener('touchend', (e) => {
    if (!start.length) return
    const dx = e.changedTouches[0].clientX - start[0]
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - start[1]))
      go(dx < 0 ? 1 : -1)
    start = []
  })
}
const slides = all('.slide')
if (slides.length > 1) {
  let current = 0
  function turn(delta: number) {
    current = (current + delta + slides.length) % slides.length
    slides.forEach((slide, i) => {
      slide.classList.toggle('current', i === current)
      slide.inert = i !== current
    })
    el('.meter span').textContent = String(current + 1).padStart(2, '0')
    el('.meter').classList.toggle('second', !!current)
  }
  for (const b of all('.turn button')) b.onclick = () => turn(Number(b.dataset.step))
  swipe(el('.hero'), turn)
}
if (el('.gallery')) {
  const thumbs = all('.thumbs button'),
    viewer = dialog('viewer')
  const stage = el('#viewer .stage')
  let index = 0,
    zoom = 1
  const large = el<HTMLImageElement>('#viewer img')
  function scale(value: number) {
    zoom = Math.max(1, Math.min(4, value))
    large.style.width = zoom * 100 + '%'
    large.style.height = zoom * 100 + '%'
    stage.scrollLeft = (stage.scrollWidth - stage.clientWidth) / 2
    stage.scrollTop = (stage.scrollHeight - stage.clientHeight) * 0.62
  }
  function show(i: number) {
    index = (i + thumbs.length) % thumbs.length
    thumbs.forEach((b, j) => b.setAttribute('aria-pressed', String(j === index)))
    const current = thumbs[index]
    const source = el<HTMLSourceElement>('.gallery source')
    source.media = index === 0 ? '(max-width:700px)' : 'not all'
    for (const img of document.querySelectorAll<HTMLImageElement>('.stage img')) {
      if (img !== large) img.srcset = current.querySelector('img')!.srcset
      img.src = current.dataset.src!
      img.alt = current.querySelector('img')!.alt
    }
    el<HTMLAnchorElement>('#original').href = current.dataset.original!
    const position = index + 1 + ' / ' + thumbs.length
    el('.zoomtools span').textContent = position
    if (el('.position')) el('.position').textContent = position
    scale(1)
  }
  thumbs.forEach((b, i) => (b.onclick = () => show(i)))
  el('.thumbs').onkeydown = (e) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return
    e.preventDefault()
    show(index + (e.key === 'ArrowLeft' ? -1 : 1))
    thumbs[index].focus()
  }
  for (const b of all('[data-zoom]')) b.onclick = () => scale(zoom + Number(b.dataset.zoom))
  for (const b of all('#viewer [data-step]')) b.onclick = () => show(index + Number(b.dataset.step))
  el('.gallery .stage img').onclick = () => viewer.showModal()
  large.onclick = () => scale(zoom === 1 ? 2 : 1)
  viewer.onclose = () => scale(1)
  viewer.onkeydown = (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      show(index + (e.key === 'ArrowLeft' ? -1 : 1))
    }
    if (e.key === '+' || e.key === '-') scale(zoom + (e.key === '+' ? 1 : -1))
  }
  swipe(stage, (n) => {
    if (zoom === 1) show(index + n)
  })
  swipe(el('.gallery .stage'), (n) => show(index + n))
  show(0)
}
const buy = el<HTMLAnchorElement>('#buy')
if (buy)
  for (const select of all('.summary select'))
    select.onchange = () => {
      const options: { color?: string; size?: string; shopier: string }[] = JSON.parse(
        buy.dataset.options!,
      )
      buy.href =
        options.find(
          (v) =>
            !(!v.color && !v.size) &&
            (v.color || '') === (field('color')?.value || '') &&
            (v.size || '') === (field('size')?.value || ''),
        )?.shopier || buy.dataset.url!
    }
