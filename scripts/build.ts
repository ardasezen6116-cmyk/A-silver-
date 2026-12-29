import { createHash } from 'node:crypto'
import { bluePortrait } from './editorial.ts'
import {
  readFileSync as read,
  writeFileSync as write,
  mkdirSync as mkdir,
  existsSync,
  statSync,
  rmSync,
  renameSync,
} from 'node:fs'
import { dirname } from 'node:path'
import sharp from 'sharp'
import ts from 'typescript'
import { validate, terms, type Product } from '../src/model.ts'
import { info } from '../src/info.ts'
import { page, detail, home, guide, catalog, route, facts, media } from '../src/components.ts'

export async function build() {
  const domain = process.env.SITE_URL || ''
  if (domain && (!domain.startsWith('https://') || new URL(domain).origin !== domain))
    throw Error('SITE_URL yalnızca HTTPS kökü olmalı')
  const list: Product[] = JSON.parse(read('data/products.json', 'utf8'))
  validate(list)
  const items = list.filter((p) => p.status === 'published' || (!domain && p.status === 'preview'))
  // Campaign compositions are tied to one exact photograph. A renamed or replaced
  // source must be reviewed before the same silhouette can be used again.
  for (const item of items) {
    if (domain) item.editorial = item.editorial.filter((ph) => ph.approved === true)
    for (const ph of item.editorial) {
      const source =
        ph.file === 'kanat-model.png'
          ? ['2.jpeg', '56738dcbc9464716075493b9ceed8dd5e67d5e59af7f2bba7f1e662d8239c70a']
          : ph.file === 'mavi-studyo.webp'
            ? ['4.jpeg', '71b73f58d1cbc4abd1ee986825a6b34263dba86b8583a0041dd225069dc57593']
            : null
      if (
        source &&
        (!item.photos.some((x) => x.file === source[0]) ||
          createHash('sha256')
            .update(read('originals/' + source[0]))
            .digest('hex') !== source[1])
      )
        throw Error('Editoryal kaynak değişmiş ' + item.id)
    }
  }
  if (domain && !items.length) throw Error('Yayın için onaylı ürün yok')
  const out = 'dist'
  const tmp = out + '.building-' + process.pid
  rmSync(tmp, { recursive: true, force: true })
  const put = (key: string, value: string | Buffer) => {
    mkdir(dirname(tmp + '/' + key), { recursive: true })
    write(tmp + '/' + key, value)
  }
  mkdir('.cache', { recursive: true })
  for (const key of ['kesit.webp', 'kivrim.webp'])
    put('media/' + key, read('assets/editorial/' + key))
  if (items.some((p) => p.editorial.some((ph) => ph.file === 'mavi-studyo.webp'))) {
    put('media/mavi-model.webp', await bluePortrait())
  }
  if (items.some((p) => p.editorial.some((ph) => ph.file === 'kanat-model.png'))) {
    const source = 'assets/editorial/kanat-model.png'
    const mobile = '.cache/kanat-model-mobile.avif'
    if (!existsSync(mobile) || statSync(mobile).mtimeMs < statSync(source).mtimeMs)
      await sharp(source)
        .extract({ left: 1030, top: 40, width: 2040, height: 2008 })
        .resize(900)
        .avif({ quality: 66, effort: 4 })
        .toFile(mobile)
    put('media/kanat-model-mobile.avif', read(mobile))
    for (const width of [960, 1920]) {
      const file = 'kanat-model-' + width + '.webp'
      const cache = '.cache/' + file
      if (!existsSync(cache) || statSync(cache).mtimeMs < statSync(source).mtimeMs) {
        await sharp(source)
          .resize(width)
          .webp({ quality: 93, effort: 5, smartSubsample: true })
          .toFile(cache)
      }
      put('media/' + file, read(cache))
    }
  }
  let fonts = ''
  for (const [family, pkg, variant, weight] of [
    ['Serif', '@fontsource/cormorant-garamond', '500-normal', '500'],
    ['Serif', '@fontsource/cormorant-garamond', '500-italic', '500'],
    ['Sans', '@fontsource-variable/manrope', 'wght-normal', '200 800'],
  ]) {
    const dir = 'node_modules/' + pkg + '/'
    const slug = pkg.split('/')[1]
    put('fonts/' + slug + '.txt', read(dir + 'LICENSE'))
    for (const subset of ['latin', 'latin-ext']) {
      const filename = `${slug}-${subset}-${variant}.woff2`
      put('fonts/' + filename, read(dir + 'files/' + filename))
      fonts += `@font-face{font-family:AS${family};font-display:swap;font-style:${variant.split('-')[1]};font-weight:${weight};src:url(/fonts/${filename}) format('woff2');${subset === 'latin-ext' ? 'unicode-range:U+0100-024F,U+1E00-1EFF,U+20BA;' : ''}}\n`
    }
  }
  put('style.css', fonts + read('src/style.css', 'utf8'))
  for (const name of ['client', 'model']) {
    const code = read('src/' + name + '.ts', 'utf8').replaceAll('./model.ts', './model.js')
    put(
      name + '.js',
      ts.transpileModule(code, {
        compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
      }).outputText,
    )
  }
  const paths: string[] = []
  function render(path: string, title: string, desc: string, html: string, p?: Product) {
    if (!['/favoriler/', '/404.html'].includes(path)) paths.push(path)
    put(
      path.slice(1) + (path.endsWith('/') ? 'index.html' : ''),
      page(path, title, desc, html, domain, p, items[0]?.photos[0]),
    )
  }
  const covers = new Set(items.map((p) => p.photos[0].file))
  for (const file of new Set(items.flatMap((p) => p.photos.map((ph) => ph.file)))) {
    const src = 'originals/' + file
    const modified = statSync(src).mtimeMs
    put('originals/' + file, read(src))
    if (covers.has(file)) {
      const key = file + '-mobile.avif'
      const cache = '.cache/' + key
      if (!existsSync(cache) || statSync(cache).mtimeMs < modified)
        await sharp(src)
          .rotate()
          .resize({ width: 800, withoutEnlargement: true })
          .avif({ quality: 55, effort: 4 })
          .toFile(cache)
      put('media/' + key, read(cache))
    }
    for (const w of [160, 400, 800, 1200]) {
      const key = media({ file, alt: '' }, w)
      const cached = '.cache/v2-' + key.split('/').pop()
      if (!existsSync(cached) || statSync(cached).mtimeMs < modified)
        await sharp(src)
          .rotate()
          .resize({ width: w, withoutEnlargement: true })
          .webp({ quality: w === 1200 ? 92 : 83, effort: 4 })
          .toFile(cached)
      put(key, read(cached))
    }
  }
  render(
    '/',
    '925 Ayar Gümüş Takılar',
    'A Silver yüzük, bileklik, kolye, küpe, inci, zincir ve erkek yüzük koleksiyonlarını inceleyin.',
    home(items),
  )
  render(
    '/urunler/',
    'Tüm ürünler',
    'Takıları arayın, kategoriye göre süzün ve karşılaştırın.',
    catalog(items, false),
  )
  render(
    '/favoriler/',
    'Favorilerim',
    'Bu tarayıcıda sakladığınız takıları inceleyin.',
    catalog(items, true),
  )
  render(
    '/404.html',
    'Sayfa bulunamadı',
    'Aradığınız sayfa mevcut değil.',
    '<section class="empty"><h1>Sayfa bulunamadı</h1><a class="more" href="/urunler/">Tüm ürünlere dön</a></section>',
  )
  for (const [key, [title, sections]] of Object.entries(info))
    render('/' + key + '/', title, sections[0][1], guide(title, sections))
  for (const p of items)
    render(
      route(p),
      p.seo.title || p.name || p.label,
      p.seo.description || p.description,
      detail(p, items),
      p,
    )
  put(
    'compare.json',
    JSON.stringify(
      items.map((p) => ({
        id: p.id,
        terms: terms(p),
        name: p.name || p.label,
        path: route(p),
        image: media(p.photos[0], 400),
        facts: Object.fromEntries(
          [
            ...facts(p),
            ['Açıklama', p.description],
            ['Renk', p.colors.join(', ')],
            ['Ölçü', p.sizes.join(', ')],
            ['Fiyat', p.price ? p.price + ' ' + p.currency : ''],
          ].filter(([, v]) => v),
        ),
      })),
    ),
  )
  put(
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${domain ? paths.map((path) => '<url><loc>' + domain + path + '</loc></url>').join('') : ''}</urlset>`,
  )
  put(
    'robots.txt',
    domain
      ? 'User-agent: *\nAllow: /\nSitemap: ' + domain + '/sitemap.xml\n'
      : 'User-agent: *\nDisallow: /\n',
  )

  rmSync(out, { recursive: true, force: true })
  renameSync(tmp, out)
  console.log(out, items.length, 'ürün', paths.length, 'sayfa')
}
if (import.meta.main) await build()
