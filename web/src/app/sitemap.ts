import type { MetadataRoute } from 'next'
import { listCompanies, listJobs } from '@/lib/data'

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? 'https://openngo.my'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ items: companies }, { items: jobs }] = await Promise.all([
    listCompanies({ limit: 500 }),
    listJobs({ limit: 500 }),
  ])

  const ngoRoutes: MetadataRoute.Sitemap = [...companies, ...jobs].map(item => ({
    url: `${BASE_URL}/ngo/${item.slug}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: 0.8,
  }))

  return [
    { url: BASE_URL, lastModified: new Date(), changeFrequency: 'daily', priority: 1 },
    { url: `${BASE_URL}/submit`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    { url: 'https://www.openngo.my/people/rashad', lastModified: new Date(), changeFrequency: 'yearly', priority: 0.3 },
    ...ngoRoutes,
  ]
}
