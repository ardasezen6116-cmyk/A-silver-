import { categories, terms, purchase, link, type Product, type Photo } from './model.ts'
import { info } from './info.ts'
export const esc = (v: unknown) =>
  String(v ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
export const json = (v: unknown) => JSON.stringify(v).replaceAll('<', '\\u003c')
const paths = {
  heart:
    'M20.5 5.5c-2.4-2.5-6.1-2-8.5.9-2.4-2.9-6.1-3.4-8.5-.9-2.5 2.6-1.8 6.2.5 8.5l8 7.3 8-7.3c2.3-2.3 3-5.9.5-8.5Z',
  search: 'M17.5 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l6 6',
  arrow: 'M2 12h20m-6-6 6 6-6 6',
  menu: 'M2 6h20M2 12h20M2 18h15',
  close: 'M4 4l16 16M4 20 20 4',
  zoom: 'M17.5 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l6 6M7 10.5h7m-3.5-3.5v7',
  compare: 'M2 4h8v16H2zM14 4h8v16h-8z',
  plus: 'M4 12h16M12 4v16',
  minus: 'M4 12h16',
}
const icon = (key: keyof typeof paths) =>
  `<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`
const arrow = icon('arrow')
const control = (label: string, key: keyof typeof paths, attrs: string) =>
  `<button type="button" class="icon" aria-label="${label}" ${attrs}>${icon(key)}</button>`
const close = control('Kapat', 'close', 'data-close')
const logo = '<a class="word" href="/" lang="en">A Silver</a>'
const all = '<a href="/urunler/">Tüm Ürünler</a>'
const nav =
  Object.entries(categories)
    .map(([k, v]) => `<a href="/urunler/?kategori=${k}">${v}</a>`)
    .join('') + all
const guides = Object.entries(info)
  .map(([k, [title]]) => `<a href="/${k}/">${title}</a>`)
  .join('')
const header = `<a class="skip" href="#icerik">İçeriğe geç</a>
<header><div class="wrap bar">${control('Menüyü aç', 'menu', 'data-open="menu" aria-haspopup="dialog"')}${logo}
<nav aria-label="Ana menü">${nav}</nav><div class="tools">${control('Ara', 'search', 'data-open="search" aria-haspopup="dialog"')}
<a class="icon" id="favorites" href="/favoriler/" aria-label="Favoriler">${icon('heart')}<span hidden></span></a></div></div></header>
<dialog id="menu" aria-label="Menü"><div class="row">${logo}${close}</div><nav>${nav}</nav>${guides}</dialog>
<dialog id="search" aria-label="Ürün ara"><div class="row"><h2>Arama</h2>${close}</div>
<form action="/urunler/" role="search"><input name="q" type="search" autofocus placeholder="Ürün, kategori veya malzeme ara" aria-label="Aranacak kelime">${control('Sonuçları göster', 'arrow', '').replace('type="button"', 'type="submit"')}</form>
<nav aria-label="Arama kısayolları">${nav}</nav><p id="match-count" role="status"></p><div id="matches"></div></dialog>`
const footer = `<footer><div class="wrap foot">${logo}<nav aria-label="Koleksiyonlar">${nav}</nav><nav aria-label="Bilgi ve rehberler">${guides}</nav></div></footer>
<div id="tray" hidden><button id="showCompare"></button>${control('Karşılaştırma listesini temizle', 'close', 'id="clearCompare"')}</div>
<dialog id="comparison" aria-labelledby="cmp"><div class="row"><h2 id="cmp">Karşılaştırma</h2>${close}</div><div id="columns"></div></dialog>
<div id="message" role="status"></div><script type="module" src="/client.js"></script>`
export const name = (p: Product) => esc(p.name || p.label)
const price = (p: Product) =>
  p.price && p.currency
    ? new Intl.NumberFormat('tr-TR', { style: 'currency', currency: p.currency }).format(p.price)
    : ''
export const route = (p: Product) => '/urun/' + p.slug + '/'
export const media = (ph: Photo, w = 1200) => '/media/' + ph.file + '-' + w + '.webp'
export const photo = (ph: Photo, sizes: string, priority = false) =>
  `<img width="1200" height="1600" src="${media(ph)}" srcset="${[160, 400, 800, 1200].map((w) => media(ph, w) + ' ' + w + 'w').join(', ')}" sizes="${sizes}" alt="${esc(ph.alt)}" ${priority ? 'fetchpriority="high"' : 'loading="lazy"'}>`
const fav = (p: Product) =>
  control('Favorilere ekle · ' + name(p), 'heart', `data-fav="${p.id}" aria-pressed="false"`)
const compare = (p: Product) =>
  `<button data-compare="${p.id}" aria-pressed="false">${icon('compare')}<span>Karşılaştır</span></button>`
const stock = (p: Product) => (p.stock === 'in' ? 'Stokta' : p.stock === 'out' ? 'Tükendi' : '')
export function card(p: Product, wide = false, pair = false) {
  return `<article data-item="${p.id}" data-category="${p.category}" data-terms="${esc(terms(p))}" data-price="${p.price ?? ''}">
 <a href="${route(p)}"><div class="frame">${photo(p.photos[wide && p.photos[1] ? 1 : 0], wide ? '(max-width:700px) 100vw, 55vw' : pair ? '50vw' : '(max-width:760px) 50vw, 30vw')}</div>
 <div class="caption"><h3>${name(p)}</h3><span>${price(p) || (wide ? arrow : '')}</span></div></a>${fav(p)}</article>`
}
export function page(
  path: string,
  title: string,
  desc: string,
  body: string,
  domain: string,
  p?: Product,
  cover?: Photo,
) {
  const canonical = domain + path
  const index = domain && !['/favoriler/', '/404.html'].includes(path)
  const sharePhoto = p?.photos[0] || cover
  const schema =
    p && domain
      ? {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: p.name,
          description: p.description,
          sku: p.sku || undefined,
          material: p.material,
          image: p.photos.map((ph) => domain + media(ph)),
          url: canonical,
          offers: {
            '@type': 'Offer',
            url: link(p.shopier),
            price: p.price,
            priceCurrency: p.currency,
            availability: 'https://schema.org/' + (p.stock === 'in' ? 'InStock' : 'OutOfStock'),
          },
        }
      : null
  return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>${esc(title)} | A Silver</title><meta name="description" content="${esc(desc)}">
 <meta property="og:title" content="${esc(title)} | A Silver"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="${p ? 'product' : 'website'}"><meta property="og:locale" content="tr_TR">
 ${index ? `<link rel="canonical" href="${canonical}"><meta property="og:url" content="${canonical}">` : '<meta name="robots" content="noindex,nofollow">'}
 ${index && sharePhoto ? `<meta property="og:image" content="${domain + media(sharePhoto)}"><meta property="og:image:alt" content="${esc(sharePhoto.alt)}">` : ''}
 ${schema ? `<script type="application/ld+json">${json(schema)}</script>` : ''}
 <link rel="icon" href="data:,"><link rel="stylesheet" href="/style.css"></head><body>${header}<main id="icerik">${body}</main>${footer}</body></html>`
}
const browse = `<a class="action" href="/urunler/">Koleksiyonu keşfet ${arrow}</a>`
const next = control('Sonraki fotoğraf', 'arrow', 'data-step="1"')
const prev = control('Önceki fotoğraf', 'arrow', 'data-step="-1"')
function shelf(title: string, items: Product[], wide = false) {
  return items.length
    ? `<section class="wrap shelf"><div class="row"><h2>${title}</h2><a class="more" href="/urunler/">Tüm ürünler ${arrow}</a></div>
 <div class="grid ${wide ? 'wide' : ''}">${items.map((p) => card(p, wide, items.length === 2)).join('')}</div></section>`
    : ''
}
function collections(items: Product[]) {
  const links = Object.entries(categories)
    .map(([key, title]) => {
      const p = items.find((i) => i.category === key)
      const shot = p
        ? photo(p.photos[0], '(max-width:700px) 95vw, 32vw')
        : `<img loading="lazy" width="884" height="887" alt="" src="/media/${key === 'yuzuk' ? 'kesit' : 'kivrim'}.webp">`
      return `<a href="/urunler/?kategori=${key}" class="${p ? 'available' : 'abstract'}">${shot}<span>${title}${arrow}</span></a>`
    })
    .join('')
  return `<section class="wrap collections"><div class="row"><h2>Koleksiyonlar</h2>
    <a class="more" href="/urunler/">Tüm ürünler ${arrow}</a></div>
    <nav class="collection" aria-label="Kategoriye git">${links}</nav></section>`
}
export function home(items: Product[]) {
  const model = items.find((p) => p.editorial.some((ph) => ph.file === 'kanat-model.png'))
  const portrait = items.find((p) => p.editorial.some((ph) => ph.file === 'mavi-studyo.webp'))
  const slides = model
    ? [model, ...items.filter((i) => i !== model).slice(0, 1)]
    : items.slice(0, 2)
  if (!slides.length) return `<section class="empty"><h1>A Silver</h1>${browse}</section>`
  const campaign = model?.editorial.find((ph) => ph.file === 'kanat-model.png')
  const images = slides
    .map((x, i) => {
      const shot =
        x === model && campaign
          ? `<picture>
     <source media="(max-width:700px)" srcset="/media/kanat-model-mobile.avif">
     <img width="1920" height="1280" src="/media/kanat-model-1920.webp" srcset="/media/kanat-model-960.webp 960w, /media/kanat-model-1920.webp 1920w" sizes="80vw" alt="${esc(campaign.alt)}" fetchpriority="high"></picture>`
          : photo(x.photos[0], '(max-width:700px) 100vw, 66vw', !i)
      return `<a class="slide ${x === model ? 'model' : ''} ${i ? '' : 'current'}" href="${route(x)}" ${i ? 'inert' : ''} aria-label="${name(x)} ürününü incele">${shot}</a>`
    })
    .join('')
  const p = portrait || slides[0]
  const lead = portrait
    ? `<img width="1536" height="1024" loading="lazy" decoding="async" src="/media/mavi-model.webp" alt="${esc(portrait.editorial.find((ph) => ph.file === 'mavi-studyo.webp')!.alt)}">`
    : photo(p.photos.at(-1)!, '(max-width:700px) 100vw, 55vw')
  return `<section class="hero" aria-label="Koleksiyon vitrini">
 ${images}
 <div class="copy"><h1>Gümüşün<br>Sanatsal Formu</h1><p>925 ayar gümüş koleksiyonu</p>${browse}</div>
 ${slides.length > 1 ? `<div class="meter"><span aria-live="polite">01</span><i></i>02</div><div class="turn">${prev}${next}</div>` : ''}</section>
 ${collections(items)}
 ${shelf('Seçkimiz', items.slice(0, 2), true)}
 ${shelf('Yeni gelenler', items.filter((i) => i.isNew && i.contentApproved).slice(0, 4))}
 ${shelf('Çok satanlar', items.filter((i) => i.bestSeller && i.contentApproved).slice(0, 4))}
 <section id="editoryal" class="editorial"><a${portrait ? ' class="portrait"' : ''} href="${route(p)}">${lead}</a>
 <div><h2>${name(p)}</h2><p>${esc(p.editorialStory || p.story || p.description)}</p><a class="more" href="${route(p)}">Ürünü incele ${arrow}</a></div></section>`
}
export function catalog(items: Product[], saved: boolean) {
  return `<section class="wrap listing" data-saved="${saved}"><h1>${saved ? 'Favorilerim' : 'Tüm ürünler'}</h1>
 <div class="filters"><label>${icon('search')}<input id="query" type="search" aria-label="Ürün ara" placeholder="Ürün ara"></label>
 <select aria-label="Kategori" id="category"><option value="">Tüm kategoriler</option>${Object.entries(
   categories,
 )
   .map(([k, v]) => `<option value="${k}">${v}</option>`)
   .join('')}</select>
 <select id="sort" aria-label="Sıralama"><option value="">Sırala</option><option value="asc">Fiyat artan</option><option value="desc">Fiyat azalan</option></select></div>
 <div class="row count"><span role="status"></span><button id="reset" hidden>Filtreleri temizle</button></div>
 <h2 class="sr">Ürün listesi</h2><div class="grid">${items.map((p) => card(p, false, items.length === 2)).join('')}</div>
 <div class="empty" hidden><h2></h2><p></p>${browse}</div></section>`
}
export function facts(p: Product) {
  return Object.entries({
    Kategori: categories[p.category],
    Malzeme: p.material,
    ...p.specs,
    Stok: stock(p),
    'Ürün kodu': p.sku,
  }).filter(([, v]) => v)
}
export function detail(p: Product, list: Product[]) {
  const url = purchase(p)
  const variants = [
    ['Renk', p.colors],
    ['Ölçü', p.sizes],
  ] as const
  const gallery = (zoom = false) =>
    `<div class="stage">${!zoom && p.photos.length > 1 ? '<span class="position" role="status"></span>' : ''}${zoom ? `<img width="1200" height="1600" alt="${esc(p.photos[0].alt)}" src="${media(p.photos[0])}" loading="lazy">` : `<picture><source media="(max-width:700px)" type="image/avif" srcset="/media/${p.photos[0].file}-mobile.avif">${photo(p.photos[0], '(max-width:700px) 90vw, 47vw', true)}</picture>`}${!zoom ? control('Tam ekran aç', 'zoom', 'data-open="viewer"') : ''}</div>`
  return `<div class="wrap"><nav class="crumb" aria-label="Gezinti"><a href="/">Ana sayfa</a> / <a href="/urunler/?kategori=${p.category}">${categories[p.category]}</a></nav>
 <section class="detail"><div class="gallery">${gallery()}
 <div class="thumbs" aria-label="Fotoğraf seçimi" role="group">${p.photos.map((ph, i) => `<button aria-label="${i + 1}. fotoğraf" data-original="/originals/${ph.file}" data-src="${media(ph)}" aria-pressed="${i === 0}">${photo(ph, '80px')}</button>`).join('')}</div>
 <a id="original" href="/originals/${p.photos[0].file}" target="_blank" rel="noopener">Orijinal fotoğrafı aç ↗</a></div>
 <dialog id="viewer" aria-label="Tam ekran galeri">${gallery(true)}<div class="zoomtools">${prev}<span role="status"></span>${next}${control('Uzaklaştır', 'minus', 'data-zoom="-1"')}${control('Yakınlaştır', 'plus', 'data-zoom="1"')}${close}</div></dialog>
 <div class="summary"><div class="row"><h1>${name(p)}</h1>${fav(p)}</div>
 ${p.price ? `<p class="price">${price(p)}</p>` : ''}${p.story ? `<p class="story">${esc(p.story)}</p>` : ''}
 <p>${esc(p.description)}</p>
 <dl>${facts(p)
   .map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`)
   .join('')}</dl>
 ${variants.map(([label, values], i) => (values.length ? `<label>${label}<select id="${i ? 'size' : 'color'}"><option value="">Seçin</option>${values.map((v) => `<option>${esc(v)}</option>`).join('')}</select></label>` : '')).join('')}
 ${url ? `<a class="action" id="buy" data-url="${esc(url)}" data-options="${esc(json(p.variants.map((v) => ({ ...v, shopier: link(v.shopier) }))))}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Shopier’de satın al ↗</a>` : `<button class="action" disabled>${p.stock === 'out' ? 'Tükendi' : 'Satın almaya kapalı'}</button>`}
 ${p.colors.length + p.sizes.length ? '<p>Renk ve ölçü seçiminizi Shopier’de tamamlayın.</p>' : ''}
 ${compare(p)}</div></section></div>
 ${shelf('Benzer ürünler', list.filter((v) => v.category === p.category && v.id !== p.id).slice(0, 4))}`
}
export function guide(title: string, sections: string[][]) {
  return `<section class="wrap guide"><h1>${title}</h1>${sections.map(([q, a]) => `<details open><summary>${q}</summary><p>${a}</p></details>`).join('')}${browse}</section>`
}
