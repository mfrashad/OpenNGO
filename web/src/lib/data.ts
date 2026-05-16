import type { Listing, TaxonomyTerm, SearchParams } from './types'

// eslint-disable-next-line @typescript-eslint/no-require-imports
const companiesRaw: Listing[] = require('@/data/companies.json')
// eslint-disable-next-line @typescript-eslint/no-require-imports
const jobsRaw: Listing[] = require('@/data/jobs.json')
// eslint-disable-next-line @typescript-eslint/no-require-imports
const listingsRaw: Listing[] = require('@/data/listings.json')
// eslint-disable-next-line @typescript-eslint/no-require-imports
const taxonomiesRaw: Record<string, { term_slug: string; term_label: string }[]> = require('@/data/taxonomies.json')

function applyFilters(items: Listing[], params: SearchParams): Listing[] {
  const q = params.q?.toLowerCase()
  const loc = params.location?.toLowerCase()
  const sector = params.sector?.toLowerCase()
  const category = params.category?.toLowerCase()
  let out = items

  if (q) out = out.filter(c =>
    c.name?.toLowerCase().includes(q) ||
    (c.description ?? '').toLowerCase().includes(q)
  )
  if (loc) out = out.filter(c => (c.location ?? '').toLowerCase() === loc)
  if (sector) out = out.filter(c =>
    c.taxonomies.some(t => t.taxonomy === 'sector' && t.term_slug.toLowerCase() === sector)
  )
  if (category) out = out.filter(c =>
    c.taxonomies.some(t => t.taxonomy === 'category' && t.term_slug.toLowerCase() === category)
  )
  return out
}

export function listCompanies(params: SearchParams = {}): Listing[] {
  const filtered = applyFilters(companiesRaw, params)
  const limit = params.limit ?? 24
  const offset = params.offset ?? 0
  return filtered.slice(offset, offset + limit)
}

export function listJobs(params: SearchParams = {}): Listing[] {
  const filtered = applyFilters(jobsRaw, params)
  const limit = params.limit ?? 24
  const offset = params.offset ?? 0
  return filtered.slice(offset, offset + limit)
}

export function getListing(slug: string): Listing | null {
  return listingsRaw.find(l => l.slug === slug) ?? null
}

export function listTaxonomy(taxonomy: string): TaxonomyTerm[] {
  const terms = taxonomiesRaw[taxonomy]
  if (!terms) return []
  return terms.map(({ term_slug, term_label }) => ({ taxonomy, term_slug, term_label }))
}
