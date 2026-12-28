export interface TaxonomyTerm {
  taxonomy: string
  term_slug: string
  term_label: string
}

export interface Meta {
  total: number
  limit: number
  offset: number
}

interface BaseListing {
  slug: string
  url: string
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
  last_modified: string | null
  taxonomies: TaxonomyTerm[]
}

export interface Company extends BaseListing {
  kind: 'company'
  company_type: string | null
  registration_no: string | null
}

export interface Job extends BaseListing {
  kind: 'job'
  responsibilities: string | null
  requirements: string | null
  working_arrangements: string | null
  apply_url: string | null
  job_vacancy_type: string | null
  has_deadline: boolean
  event_date: string | null
}

export type Listing = Company | Job

export interface SearchParams {
  q?: string
  includeEnglish?: boolean
  location?: string
  type?: string
  category?: string
  limit?: number
  offset?: number
}
