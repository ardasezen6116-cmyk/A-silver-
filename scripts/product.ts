import { readFileSync, writeFileSync } from 'node:fs'
import { validate, type Product } from '../src/model.ts'
const file = 'data/products.json'
const list: Product[] = JSON.parse(readFileSync(file, 'utf8'))
const [slug, category] = process.argv.slice(2)
if (!slug || !category) throw Error('npm run product -- <slug> <kategori>')
list.push({
  id: slug,
  slug,
  category,
  sku: null,
  label: '',
  name: null,
  description: '',
  material: null,
  story: null,
  photos: [],
  edited: [],
  editorial: [],
  specs: {},
  price: null,
  currency: null,
  stock: null,
  colors: [],
  sizes: [],
  variants: [],
  shopier: null,
  isNew: false,
  bestSeller: false,
  status: 'draft',
  imageVerified: false,
  contentApproved: false,
  createdAt: new Date().toISOString(),
  updatedAt: null,
  seo: {},
})
validate(list)
writeFileSync(file, JSON.stringify(list, null, 2) + '\n')
console.log('Taslak eklendi', slug)
