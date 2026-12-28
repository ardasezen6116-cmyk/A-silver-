import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import {
  mkdtempSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  symlinkSync,
  rmSync,
  existsSync,
} from 'node:fs'
import { resolve, join } from 'node:path'
import { tmpdir } from 'node:os'
import { type Product } from '../src/model.ts'

test('Özgün fotoğraflar derlemede değişmez', () => {
  const list: Product[] = JSON.parse(readFileSync('data/products.json', 'utf8'))
  for (const p of list.filter((p) => p.status !== 'draft')) {
    for (const { file } of p.photos)
      assert.deepEqual(readFileSync('originals/' + file), readFileSync('dist/originals/' + file))
  }
})

test('İzole yayın derlemesi yalnız onaylı ürünü, teklifi ve dizin adreslerini içerir', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'a-silver-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  for (const folder of ['node_modules', 'src', 'assets', 'originals'])
    symlinkSync(resolve(folder), join(root, folder), 'dir')
  mkdirSync(join(root, 'data'))
  const write = (data: Product[]) =>
    writeFileSync(join(root, 'data/products.json'), JSON.stringify(data))
  const read = (path: string) => readFileSync(join(root, 'dist', path), 'utf8')
  const list: Product[] = JSON.parse(readFileSync('data/products.json', 'utf8'))
  const domain = 'https://catalog.invalid'
  const build = () =>
    execFileSync(process.execPath, [resolve('scripts/build.ts')], {
      cwd: root,
      env: { ...process.env, SITE_URL: domain },
      stdio: 'pipe',
    })
  const preview: Product = { ...list[1], status: 'preview' }
  write([preview])
  assert.throws(build, /onaylı ürün yok/)
  const product: Product = {
    ...list[0],
    slug: 'test',
    name: 'TEST',
    material: 'TEST',
    stock: 'in',
    contentApproved: true,
    imageVerified: true,
    price: 1,
    currency: 'TRY',
    shopier: { verified: true, url: 'https://www.shopier.com/12345678' },
    status: 'published',
    editorial: [],
  }
  write([product, preview])
  build()
  assert.equal(existsSync(join(root, 'dist/urun', preview.slug)), false)
  assert.equal(existsSync(join(root, 'dist/originals', preview.photos[0].file)), false)
  assert(!read('sitemap.xml').includes('favoriler'))
  assert(read('sitemap.xml').includes(domain + '/urun/test/'))
  assert(read('robots.txt').includes('Sitemap: ' + domain + '/sitemap.xml'))
  assert(read('index.html').includes('og:image'))
  assert(read('favoriler/index.html').includes('noindex'))
  const html = read('urun/test/index.html')
  assert(html.includes('rel="canonical" href="' + domain + '/urun/test/"'))
  assert.equal(
    JSON.parse(html.match(/application\/ld\+json">(.*?)<\/script>/)![1]).offers.url,
    product.shopier!.url,
  )
})
