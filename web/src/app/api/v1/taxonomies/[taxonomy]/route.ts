import { NextRequest, NextResponse } from 'next/server'
import { listTaxonomy } from '@/lib/data'

const KNOWN_TAXONOMIES = new Set([
  'location',
  'category',
  'company-type',
  'job-qualification',
  'job-vacancy-type',
])

export function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ taxonomy: string }> }
) {
  return params.then(({ taxonomy }) => {
    if (!KNOWN_TAXONOMIES.has(taxonomy)) {
      return NextResponse.json(
        {
          error: {
            code: 'unknown_taxonomy',
            message: `Unknown taxonomy '${taxonomy}'. Valid values: ${[...KNOWN_TAXONOMIES].join(', ')}.`,
          },
        },
        { status: 404 }
      )
    }
    const data = listTaxonomy(taxonomy)
    return NextResponse.json({ data, meta: { total: data.length, limit: data.length, offset: 0 } })
  })
}
