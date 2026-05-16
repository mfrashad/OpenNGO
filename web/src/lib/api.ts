import type { Listing, TaxonomyTerm, SearchParams } from './types'

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8000/v1'

function buildUrl(path: string, params: Record<string, string | number | undefined>): string {
  const url = new URL(`${API_BASE}${path}`)
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') url.searchParams.set(k, String(v))
  }
  return url.toString()
}

export async function listCompanies(params: SearchParams = {}): Promise<Listing[]> {
  const res = await fetch(
    buildUrl('/companies', {
      q: params.q,
      location: params.location,
      sector: params.sector,
      category: params.category,
      limit: params.limit ?? 24,
      offset: params.offset ?? 0,
    }),
    { next: { revalidate: 300 } }
  )
  if (!res.ok) return []
  return res.json()
}

export async function listJobs(params: SearchParams = {}): Promise<Listing[]> {
  const res = await fetch(
    buildUrl('/jobs', {
      q: params.q,
      location: params.location,
      sector: params.sector,
      category: params.category,
      limit: params.limit ?? 24,
      offset: params.offset ?? 0,
    }),
    { next: { revalidate: 300 } }
  )
  if (!res.ok) return []
  return res.json()
}

export async function getListing(slug: string): Promise<Listing | null> {
  const res = await fetch(`${API_BASE}/listings/${encodeURIComponent(slug)}`, {
    next: { revalidate: 300 },
  })
  if (res.status === 404) return null
  if (!res.ok) return null
  return res.json()
}

export async function listTaxonomy(taxonomy: string): Promise<TaxonomyTerm[]> {
  const res = await fetch(`${API_BASE}/taxonomies/${encodeURIComponent(taxonomy)}`, {
    next: { revalidate: 3600 },
  })
  if (!res.ok) return []
  return res.json()
}
