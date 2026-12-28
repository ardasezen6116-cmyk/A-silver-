import { chromium, type Page } from 'playwright'
import { readFileSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { page, catalog, detail } from '../src/components.ts'
import { type Product } from '../src/model.ts'
import { server } from '../scripts/server.ts'
import { once } from 'node:events'
const app = server().listen(0, '127.0.0.1')
await once(app, 'listening')
const origin = 'http://127.0.0.1:' + (app.address() as { port: number }).port
const out = process.env.QA_DIR || '.qa'
mkdirSync(out, { recursive: true })
const errors: string[] = []
const data: Product[] = JSON.parse(readFileSync('data/products.json', 'utf8'))
const accessible = data.filter((p) => p.status !== 'draft')
const browser = await chromium.launch({ channel: 'chrome' })
function observe(p: Page) {
  p.setDefaultTimeout(8000)
  p.setDefaultNavigationTimeout(20000)
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (['warning', 'error'].includes(m.type())) errors.push(m.text())
  })
}
async function check(p: Page) {
  await p.evaluate(async () => {
    await document.fonts.ready
  })
  assert((await p.title()).includes('A Silver'))
  assert(await p.locator('main').innerText())
  assert(!(await p.locator('vite-error-overlay,astro-dev-toolbar').count()))
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    p.url() + ' yatay taşma ' + p.viewportSize()?.width,
  )
}
async function shot(p: Page, key: string) {
  await p.evaluate(async () => {
    await Promise.all(
      [...document.images].map((img) => {
        img.loading = 'eager'
        return img.decode()
      }),
    )
  })
  await p.screenshot({ path: out + '/' + key + '.jpg', fullPage: true, quality: 90 })
}
try {
  for (const width of [360, 390, 430, 768, 1024, 1440, 1920]) {
    const mobile = width < 801
    const p = await browser.newPage({
      viewport: { width, height: mobile ? 844 : 950 },
      hasTouch: mobile,
      isMobile: mobile,
      reducedMotion: 'reduce',
    })
    observe(p)
    const click = (s: string) => p.locator(s).first().click()
    await p.goto(origin + '/')
    assert.equal(p.url(), origin + '/')
    await check(p)
    await shot(p, 'ana-' + width)
    const editorial = p.locator('#editoryal')
    const model = p.locator('.hero .model.current')
    assert.equal(await model.count(), 1)
    assert.equal(await model.getAttribute('href'), '/urun/yesil-kanatli-kolye/')
    assert.equal(await p.locator('.collection a').count(), 3)
    const heroImage = model.locator('img')
    assert(
      await heroImage.evaluate(
        (img) => img instanceof HTMLImageElement && img.currentSrc.includes('kanat-model-'),
      ),
    )
    if (width < 701) {
      const photo = (await heroImage.boundingBox())!
      const title = (await p.locator('h1').boundingBox())!
      assert(photo.y + photo.height * 0.8 < title.y, 'Damla başlığın üstünde kalmalı')
    }

    assert.equal(
      await editorial.locator('.portrait').getAttribute('href'),
      '/urun/mavi-damlali-kolye/',
    )
    assert(await editorial.locator('p').innerText())
    assert(
      await editorial
        .locator('img')
        .evaluate(
          (img) =>
            img instanceof HTMLImageElement &&
            img.complete &&
            img.naturalWidth > 0 &&
            img.currentSrc.includes('mavi-model.webp'),
        ),
    )
    await editorial.screenshot({ path: out + '/editoryal-' + width + '.png' })
    assert(
      await p.evaluate(async () => {
        await document.fonts.ready
        return (
          await Promise.all(
            ['500 20px ASSerif', 'italic 500 20px ASSerif', '500 16px ASSans'].map((font) =>
              document.fonts.load(font, 'İıŞşĞğÜüÖöÇç'),
            ),
          )
        ).every((faces) => faces.length >= 2)
      }),
    )
    if (width === 390) console.log((await p.locator('header').ariaSnapshot()).slice(0, 600))
    await click('.turn [data-step="1"]')
    assert.equal(await p.locator('.meter span').innerText(), '02')
    assert.equal(
      await p.locator('.slide.current').getAttribute('href'),
      '/urun/mavi-damlali-kolye/',
    )
    await click('.turn [data-step="-1"]')
    assert.equal(await model.count(), 1)
    await click('.collection a[href*="bileklik"]')
    await p.waitForURL('**/urunler/?kategori=bileklik')
    if (!accessible.some((x) => x.category === 'bileklik'))
      await p.locator('.empty:visible').waitFor()
    await click('#reset')
    await check(p)
    await shot(p, 'katalog-' + width)
    if (mobile) {
      await click('[data-open=menu]')
      assert(await p.locator('#menu').isVisible())
      await p.keyboard.press('Escape')
      assert(await p.locator('[data-open=menu]').evaluate((b) => b === document.activeElement))
    }
    await click(mobile ? '[data-open=menu]' : 'header nav a[href*="kolye"]')
    if (mobile) await click('#menu nav a[href*="kolye"]')
    await p.waitForURL('**/urunler/?kategori=kolye')
    assert.equal(
      await p.locator('article:visible').count(),
      accessible.filter((x) => x.category === 'kolye').length,
    )
    await click('[data-open=search]')
    await p.locator('#search input').fill('olmayan-sonuç')
    await p.locator('#match-count').filter({ hasText: 'Eşleşen ürün bulunamadı' }).waitFor()
    await p.locator('#search input').fill('YESIL')
    await p.locator('#matches a').waitFor()
    assert.equal(await p.getAttribute('#matches a', 'href'), '/urun/yesil-kanatli-kolye/')
    await p.keyboard.press('Enter')
    await p.waitForURL('**/urunler/?q=YESIL')
    await check(p)
    assert(await p.locator('article[data-item="p02"]').isVisible())
    await p.fill('#query', 'olmayan-sonuç')
    await p.selectOption('#category', 'yuzuk')
    assert(await p.locator('.empty').isVisible())
    await click('#reset')
    assert.equal(await p.locator('article:visible').count(), accessible.length)
    await click('article[data-item=p01] [data-fav]')
    await p.reload()
    await click('#favorites')
    await check(p)
    assert.equal(await p.locator('article:visible').count(), 1)
    await click('article:visible a')
    await check(p)
    await shot(p, 'detay-' + width)
    assert(await p.locator('.story').innerText())
    if (data.find((p) => p.id === 'p01')?.status === 'preview')
      assert(await p.locator('.summary .action').isDisabled())
    assert.equal(await p.locator('.thumbs button').count(), 4)
    await click('.thumbs button:nth-child(2)')
    assert.equal(await p.locator('#original').getAttribute('href'), '/originals/5.jpeg')
    await p.waitForFunction(() =>
      document
        .querySelector<HTMLImageElement>('.gallery .stage img')
        ?.currentSrc.includes('5.jpeg-'),
    )
    await p.keyboard.press('ArrowRight')
    assert.equal(await p.locator('.position').textContent(), '3 / 4')
    await p.keyboard.press('ArrowLeft')
    await click('[data-open=viewer]')
    await click('[data-zoom="1"]')
    assert(await p.locator('#viewer .stage').evaluate((b) => b.scrollWidth > b.clientWidth))
    await p.keyboard.press('ArrowRight')
    assert.equal(await p.locator('.zoomtools span').innerText(), '3 / 4')
    if (mobile) {
      const c = await p.context().newCDPSession(p)
      for (const [i, x] of [250, 180, 90, 0].entries())
        await c.send('Input.dispatchTouchEvent', {
          type: i === 0 ? 'touchStart' : i === 3 ? 'touchEnd' : 'touchMove',
          touchPoints: x ? [{ x, y: 250 }] : [],
        })
      await p.waitForFunction(
        () => document.querySelector('.zoomtools span')?.textContent === '4 / 4',
      )
    }
    await p.keyboard.press('Escape')
    await click('[data-compare]')
    await click('.shelf article a')
    await check(p)
    await shot(p, 'yesil-' + width)
    assert.equal(await p.locator('.thumbs button').count(), 3)
    await click('[data-compare]')
    await click('#showCompare')
    await p.locator('table').waitFor()
    assert.equal(await p.locator('table img').count(), 2)
    await check(p)
    await p.keyboard.press('Escape')
    await click('#clearCompare')
    await click('#favorites')
    await click('article:visible [data-fav]')
    assert(await p.locator('.empty').isVisible())
    console.log(width, 'geçti')
    await p.close()
  }
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } })
  observe(p)
  const items: Product[] = Array.from({ length: 120 }, (_, i) => ({
    ...data[0],
    id: 'test-' + i,
    slug: 'test-' + i,
    material: 'TEST Gümüş',
    name: 'TEST ' + i,
    category: ['bileklik', 'kolye', 'yuzuk'][i % 3],
    price: 120 - i,
    currency: 'TRY',
  }))
  const html = page('/test/', 'TEST', 'TEST', catalog(items, false), '')
  await p.route(origin + '/test/', (r) => r.fulfill({ contentType: 'text/html', body: html }))
  await p.goto(origin + '/test/')
  await check(p)
  assert.equal(await p.locator('article:visible').count(), 120)
  await p.fill('#query', 'GÜMÜŞ')
  await p.selectOption('#category', 'yuzuk')
  await p.selectOption('#sort', 'asc')
  assert.equal(await p.locator('article:visible').count(), 40)
  assert.equal(await p.locator('article:visible').first().getAttribute('data-price'), '1')
  await p.selectOption('#sort', 'desc')
  assert.equal(await p.locator('article:visible').first().getAttribute('data-price'), '118')
  const dst = { url: 'https://www.shopier.com/12345678', verified: true }
  const variant = { url: 'https://www.shopier.com/12345679', verified: true }
  const sample: Product = {
    ...items[0],
    colors: ['Test'],
    sizes: ['Test'],
    variants: [{ color: 'Test', size: 'Test', shopier: variant }],
    shopier: dst,
    stock: 'in',
    status: 'published',
    contentApproved: true,
    imageVerified: true,
  }
  await p.route(origin + '/varyasyon/', (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: page('/varyasyon/', 'TEST', 'TEST', detail(sample, [sample]), ''),
    }),
  )
  await p.goto(origin + '/varyasyon/')
  assert.equal(await p.getAttribute('#buy', 'href'), dst.url)
  await p.selectOption('#color', 'Test')
  await p.selectOption('#size', 'Test')
  assert.equal(await p.getAttribute('#buy', 'href'), variant.url)
  await p
    .context()
    .route(variant.url, (r) => r.fulfill({ body: 'TEST', contentType: 'text/plain' }))
  const popup = p.waitForEvent('popup')
  await p.click('#buy')
  const target = await popup
  await target.waitForLoadState()
  assert.equal(target.url(), variant.url)
  await target.close()
  for (const k of ['hakkimizda', 'yuzuk-olcusu', 'taki-bakimi', 'sikca-sorulan-sorular']) {
    await p.goto(origin + '/' + k + '/')
    await check(p)
  }
  assert.equal((await p.request.get(origin + '/yok')).status(), 404)
  await p.goto(origin + '/urunler/')
  await p.evaluate(() => localStorage.setItem('as-fav', '{'))
  await p.goto(origin + '/favoriler/')
  await p.locator('.empty:visible').waitFor()
  await p.goto(origin + '/urun/mavi-damlali-kolye/')
  await p.route('**/compare.json', (r) =>
    r.fulfill({ contentType: 'application/json', body: 'invalid' }),
  )
  await p.click('[data-compare]')
  await p.click('#showCompare')
  await p.locator('#message:not(:empty)').waitFor()
  assert.match(await p.locator('#message').innerText(), /yüklenemedi/)
  assert.deepEqual(errors, [])
  console.log('İzole 120 kayıt, varyant, taklit hedef, rehberler, 404 ve konsol geçti')
} finally {
  await browser.close()
  app.close()
}
