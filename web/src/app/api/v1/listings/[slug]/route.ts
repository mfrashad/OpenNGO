import { NextRequest, NextResponse } from 'next/server'
import { getListing } from '@/lib/data'

export function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  return params.then(({ slug }) => {
    const listing = getListing(slug)
    if (!listing) return NextResponse.json(
      { error: { code: 'not_found', message: `Listing '${slug}' not found.` } },
      { status: 404 }
    )
    return NextResponse.json({ data: listing })
  })
}
