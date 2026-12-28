// Client-side fetch only — server components use @/lib/data directly
import type { Company, Job, Listing, TaxonomyTerm, SearchParams } from './types'

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api/v1'

function buildUrl(path: string, params: Record<string, string | number | undefined>): string {
  const qs = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join('&')
  return `${API_BASE}${path}${qs ? `?${qs}` : ''}`
}

export async function listCompanies(params: SearchParams = {}): Promise<Company[]> {
  const res = await fetch(buildUrl('/companies', {
    q: params.q,
    include_english: params.includeEnglish ? 'true' : undefined,
    location: params.location,
    type: params.type,
    category: params.category,
    limit: params.limit ?? 24,
    offset: params.offset ?? 0,
  }))
  if (!res.ok) return []
  const json = await res.json()
  return json.data ?? []
}

export async function listJobs(params: SearchParams = {}): Promise<Job[]> {
  const res = await fetch(buildUrl('/jobs', {
    q: params.q,
    location: params.location,
    category: params.category,
    limit: params.limit ?? 24,
    offset: params.offset ?? 0,
  }))
  if (!res.ok) return []
  const json = await res.json()
  return json.data ?? []
}

export async function getListing(slug: string): Promise<Listing | null> {
  const res = await fetch(`${API_BASE}/listings/${encodeURIComponent(slug)}`)
  if (res.status === 404) return null
  if (!res.ok) return null
  const json = await res.json()
  return json.data ?? null
}

export async function listTaxonomy(taxonomy: string): Promise<TaxonomyTerm[]> {
  const res = await fetch(`${API_BASE}/taxonomies/${encodeURIComponent(taxonomy)}`)
  if (!res.ok) return []
  const json = await res.json()
  return json.data ?? []
}
