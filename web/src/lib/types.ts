export interface TaxonomyTerm {
  taxonomy: string
  term_slug: string
  term_label: string
}

export interface Listing {
  slug: string
  url: string
  kind: string
  name: string
  tagline: string | null
  description: string | null
  logo_url: string | null
  banner_url: string | null
  gallery: string[]
  location: string | null
  address: string | null
  latitude: number | null
  longitude: number | null
  email: string | null
  phone: string | null
  website: string | null
  socials: Record<string, string>
  company_type: string | null
  job_vacancy_type: string | null
  event_date: string | null
  registration_no: string | null
  responsibilities: string | null
  requirements: string | null
  working_arrangements: string | null
  apply_url: string | null
  has_deadline: boolean
  logo_path: string | null
  banner_path: string | null
  taxonomies: TaxonomyTerm[]
  last_fetched_at: string
  last_modified: string | null
}

export interface SearchParams {
  q?: string
  location?: string
  sector?: string
  category?: string
  limit?: number
  offset?: number
}
