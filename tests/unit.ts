import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  validate,
  terms,
  link,
  purchase,
  matches,
  comparePrice,
  type Product,
} from '../src/model.ts'
import { page, detail } from '../src/components.ts'
const list: Product[] = JSON.parse(readFileSync('data/products.json', 'utf8'))
const [first] = list
export const example: Product = {
  ...first,
  id: 'test',
  slug: 'test',
  status: 'published',
  name: 'TEST',
  material: 'TEST',
  stock: 'in',
  price: 1,
  currency: 'TRY',
  imageVerified: true,
  contentApproved: true,
  shopier: { url: 'https://www.shopier.com/12345678', verified: true },
}
test('Fotoğraf, kimlik ve yayın kapıları', () => {
  validate(list)
  assert.throws(() => validate([first, first]))
  assert.throws(() => validate([first, { ...first, id: 'abc', slug: 'abc' }]))
  assert.throws(() => validate([{ ...example, shopier: null }]))
  assert.throws(() => validate([{ ...example, imageVerified: false }]))
})
test('Türkçe arama ve çok sözcüklü özellikler', () => {
  const haystack = terms({
    ...example,
    material: 'Gümüş',
    specs: { Biçim: 'Işık çizgisi' },
    category: 'yuzuk',
  })
  for (const q of ['GÜMÜŞ', 'gumus yuzuk', 'YÜZÜK ışık', 'ISIK cizgisi'])
    assert(matches(haystack, q))
  assert(!matches(haystack, 'kırmızı'))
})
test('Eksik fiyat iki yönde de sonda', () => {
  for (const dir of ['asc', 'desc'])
    assert.deepEqual(
      [null, 200, 10].sort((a, b) => comparePrice(a, b, dir)),
      dir === 'asc' ? [10, 200, null] : [200, 10, null],
    )
})
test('Satış için doğrulanmış tekil bağlantı gerekir', () => {
  for (const url of [
    'https://www.shopier.com/SezenSilver16',
    'http://shopier.com/123',
    'https://shopier.com.invalid/123',
    'https://www.shopier.com/s/notfound/1041',
    'x',
  ])
    assert.equal(link({ url, verified: true }), '')
  assert.equal(link({ ...example.shopier!, verified: false }), '')
  assert.equal(purchase({ ...example, stock: 'out' }), '')
  assert.equal(purchase({ ...example, status: 'preview' }), '')
  assert.equal(purchase(example), example.shopier!.url)
})
test('Yalnızca kapalı testte Product, canonical ve kaçışlar', () => {
  const data = { ...example, name: '<b>Test</b>' }
  const html = page(
    '/urun/test/',
    'Test',
    'Deneme',
    detail(data, [data]),
    'https://example.invalid',
    data,
  )
  assert(!html.includes('<b>Test</b>'))
  assert(html.includes('rel="canonical"'))
  const schema = JSON.parse(html.match(/application\/ld\+json">(.*?)<\/script>/)![1])
  assert.equal(schema.offers.price, 1)
  assert.equal(schema.name, data.name)
  assert(!schema.aggregateRating)
})

test('Aynı Shopier ürününü farklı adres veya varyasyonla iki kayda bağlama', () => {
  const duplicate = { url: 'https://shopier.com/SezenSilver16/test-12345678?x=1', verified: true }
  const second = { ...example, id: 'b', slug: 'b', photos: list[1].photos, shopier: duplicate }
  assert.throws(() => validate([example, second]), /hedefi tekrarlı/)
  assert.throws(
    () =>
      validate([
        example,
        {
          ...second,
          shopier: { ...duplicate, url: 'https://shopier.com/12345679' },
          colors: ['a'],
          variants: [{ color: 'a', shopier: duplicate }],
        },
      ]),
    /hedefi tekrarlı/,
  )
  assert.throws(() => validate([{ ...example, variants: [{ shopier: duplicate }] }]), /Varyasyon/)
  assert.throws(() => validate([{ ...example, name: '   ' }]), /Yayın/)
})
