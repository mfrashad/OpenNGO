import { englishFor } from './malay-search'
import type { Company, Job, Listing, TaxonomyTerm, SearchParams } from './types'

interface RawRecord {
  slug: string
  kind: string
  name: string | null
  description: string | null
  taxonomies: TaxonomyTerm[]
  [key: string]: unknown
}

// eslint-disable-next-line @typescript-eslint/no-require-imports
const companiesRaw: RawRecord[] = require('@/data/companies.json')
// eslint-disable-next-line @typescript-eslint/no-require-imports
const jobsRaw: RawRecord[] = require('@/data/jobs.json')
// eslint-disable-next-line @typescript-eslint/no-require-imports
const listingsRaw: RawRecord[] = require('@/data/listings.json')
// eslint-disable-next-line @typescript-eslint/no-require-imports
const taxonomiesRaw: Record<string, { term_slug: string; term_label: string }[]> = require('@/data/taxonomies.json')

const BASE_FIELDS = [
  'slug', 'url', 'kind', 'name', 'tagline', 'description',
  'logo_url', 'banner_url', 'gallery', 'location', 'address',
  'latitude', 'longitude', 'email', 'phone', 'website', 'socials',
  'last_modified', 'taxonomies',
]
const COMPANY_FIELDS = [...BASE_FIELDS, 'company_type', 'registration_no']
const JOB_FIELDS = [...BASE_FIELDS, 'responsibilities', 'requirements', 'working_arrangements', 'apply_url', 'job_vacancy_type', 'has_deadline', 'event_date']

function pick<T>(record: RawRecord, keys: string[]): T {
  const out: Record<string, unknown> = {}
  for (const k of keys) if (k in record) out[k] = record[k]
  return out as T
}

function toCompany(r: RawRecord): Company { return pick<Company>(r, COMPANY_FIELDS) }
function toJob(r: RawRecord): Job { return pick<Job>(r, JOB_FIELDS) }

function toListing(r: RawRecord): Listing {
  return r.kind === 'job' ? toJob(r) : toCompany(r)
}

function applyFilters(items: RawRecord[], params: SearchParams): RawRecord[] {
  const q = params.q?.toLowerCase()
  const loc = params.location?.toLowerCase()
  const type = params.type?.toLowerCase()
  const category = params.category?.toLowerCase()
  let out = items

  if (q) out = out.filter(c =>
    (c.name ?? '').toLowerCase().includes(q) ||
    ((c.description ?? '')).toLowerCase().includes(q)
  )
  if (loc) out = out.filter(c =>
    c.taxonomies.some(t => t.taxonomy === 'location' && t.term_slug === loc)
  )
  if (type) out = out.filter(c =>
    c.taxonomies.some(t => t.taxonomy === 'company-type' && t.term_slug === type)
  )
  if (category) out = out.filter(c =>
    c.taxonomies.some(t => t.taxonomy === 'category' && t.term_slug === category)
  )
  return out
}

export function listCompanies(params: SearchParams = {}): { items: Company[]; total: number } {
  const english = params.includeEnglish && params.q ? englishFor(params.q) : undefined
  const matches = applyFilters(companiesRaw, english ? { ...params, q: params.q?.trim() } : params)
  // Both passes return references to the same records. Merge before pagination.
  const filtered = english
    ? [...new Set(matches.concat(applyFilters(companiesRaw, { ...params, q: english })))]
    : matches
  const total = filtered.length
  const limit = params.limit ?? 24
  const offset = params.offset ?? 0
  return { items: filtered.slice(offset, offset + limit).map(toCompany), total }
}

export function listJobs(params: SearchParams = {}): { items: Job[]; total: number } {
  const filtered = applyFilters(jobsRaw, params)
  const total = filtered.length
  const limit = params.limit ?? 24
  const offset = params.offset ?? 0
  return { items: filtered.slice(offset, offset + limit).map(toJob), total }
}

export function getListing(slug: string): Listing | null {
  const raw = listingsRaw.find(l => l.slug === slug)
  return raw ? toListing(raw) : null
}

export function listTaxonomy(taxonomy: string): TaxonomyTerm[] {
  const terms = taxonomiesRaw[taxonomy]
  if (!terms) return []
  return terms.map(({ term_slug, term_label }) => ({ taxonomy, term_slug, term_label }))
}
