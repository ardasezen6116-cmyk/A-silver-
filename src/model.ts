export const categories: Record<string, string> = {
  yuzuk: 'Yüzük',
  bileklik: 'Bileklik',
  kolye: 'Kolye',
  kupe: 'Küpe',
  inci: 'İnci',
  zincir: 'Zincir',
  'erkek-yuzuk': 'Erkek Yüzük',
}
export type Destination = { url: string; verified: boolean }
export type Photo = { file: string; alt: string }
export type Product = {
  id: string
  slug: string
  sku: string | null
  name: string | null
  label: string
  category: string
  material: string | null
  description: string
  story: string | null
  specs: Record<string, string>
  photos: Photo[]
  edited: Photo[]
  editorial: (Photo & { approved?: boolean })[]
  editorialStory?: string
  price: number | null
  currency: string | null
  colors: string[]
  sizes: string[]
  variants: { color?: string; size?: string; shopier: Destination }[]
  stock: 'in' | 'out' | null
  shopier: Destination | null
  isNew: boolean
  bestSeller: boolean
  status: 'draft' | 'preview' | 'published'
  imageVerified: boolean
  contentApproved: boolean
  createdAt: string | null
  updatedAt: string | null
  seo: { title?: string; description?: string }
}
export function normalize(value: string) {
  return value
    .toLocaleLowerCase('tr-TR')
    .replaceAll('ı', 'i')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .trim()
}
export function terms(p: Product) {
  return normalize(
    [
      p.name,
      p.label,
      p.description,
      categories[p.category],
      p.material,
      p.sku,
      ...p.colors,
      ...p.sizes,
      ...Object.entries(p.specs).flat(),
    ].join(' '),
  )
}
export function matches(haystack: string, query: string) {
  return normalize(query)
    .split(/\s+/)
    .every((t) => haystack.includes(t))
}
export function comparePrice(a: number | null, b: number | null, direction: string) {
  if (!direction || a === b) return 0
  if (a === null) return 1
  if (b === null) return -1
  return direction === 'asc' ? a - b : b - a
}
export function link(d: Destination | null | undefined) {
  if (d?.verified !== true) return ''
  try {
    const url = new URL(d.url)
    if (
      url.protocol !== 'https:' ||
      !['www.shopier.com', 'shopier.com'].includes(url.host) ||
      url.username ||
      url.password
    )
      return ''
    if (!/^\/(?:SezenSilver16\/)?(?:[a-z0-9-]+-)?\d+\/?$/i.test(url.pathname)) return ''
    return url.href
  } catch {
    return ''
  }
}
export function purchase(p: Product) {
  return p.status === 'published' &&
    p.stock === 'in' &&
    p.contentApproved &&
    p.imageVerified &&
    p.price &&
    p.price > 0 &&
    p.currency
    ? link(p.shopier)
    : ''
}
export function validate(list: Product[]) {
  const unique = new Set<string>()
  const destinations = new Map<string, string>()
  function claim(url: string, id: string) {
    if (!url) return
    const number = new URL(url).pathname.match(/(\d+)\/?$/)![1]
    if (destinations.has(number) && destinations.get(number) !== id)
      throw Error('Shopier hedefi tekrarlı ' + id)
    destinations.set(number, id)
  }
  for (const p of list) {
    for (const key of ['id', 'slug', 'sku'] as const) {
      const value = p[key]
      if (key === 'sku' && value === null) continue
      if (
        !value ||
        unique.has(key + ':' + value) ||
        (key !== 'sku' && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value))
      )
        throw Error('Geçersiz veya yinelenen ' + key + ' ' + value)
      unique.add(key + ':' + value)
    }
    if (!Object.hasOwn(categories, p.category)) throw Error('Geçersiz kategori ' + p.id)
    if (p.status === 'draft') continue
    if (
      typeof p.imageVerified !== 'boolean' ||
      typeof p.contentApproved !== 'boolean' ||
      typeof p.bestSeller !== 'boolean' ||
      typeof p.isNew !== 'boolean'
    )
      throw Error('Onay bilgisi hatalı ' + p.id)
    if (
      p.price !== null &&
      (!Number.isFinite(p.price) || p.price <= 0 || !p.currency || !/^[A-Z]{3}$/.test(p.currency))
    )
      throw Error('Fiyat veya para birimi eksik ' + p.id)
    const destination = link(p.shopier)
    if (p.shopier?.verified && !destination) throw Error('Shopier bağlantısı geçersiz ' + p.id)
    claim(destination, p.id)
    if (p.stock !== null && !['in', 'out'].includes(p.stock)) throw Error('Geçersiz stok ' + p.id)
    const choices = new Set<string>()
    for (const v of p.variants) {
      const target = link(v.shopier)
      const key = JSON.stringify([v.color, v.size])
      if (
        (!v.color && !v.size) ||
        choices.has(key) ||
        (v.color && !p.colors.includes(v.color)) ||
        (v.size && !p.sizes.includes(v.size)) ||
        !target
      )
        throw Error('Varyasyon doğrulanmadı ' + p.id)
      choices.add(key)
      claim(target, p.id)
    }
    for (const ph of p.editorial) {
      if (!ph.alt.trim() || !/^[a-zA-Z0-9_-]+\.(jpeg|jpg|webp|png)$/.test(ph.file))
        throw Error('Editoryal görsel hatalı ' + p.id)
    }
    if (!p.photos.length || !(p.name || p.label) || !['published', 'preview'].includes(p.status))
      throw Error('Eksik kayıt ' + p.id)
    for (const photo of p.photos) {
      if (
        !/^[a-zA-Z0-9_-]+\.(jpeg|jpg|webp|png)$/.test(photo.file) ||
        !photo.alt.trim() ||
        unique.has('photo:' + photo.file)
      )
        throw Error('Fotoğrafı kontrol et ' + photo.file)
      unique.add('photo:' + photo.file)
    }
    if (
      p.status === 'published' &&
      (!p.name ||
        !p.contentApproved ||
        !p.imageVerified ||
        !link(p.shopier) ||
        !p.price ||
        p.price <= 0 ||
        !p.currency ||
        !['in', 'out'].includes(p.stock ?? '') ||
        !p.material ||
        !p.description.trim() ||
        !p.name.trim() ||
        !p.material.trim())
    )
      throw Error('Yayın bilgileri eksik ' + p.id)
  }
}
