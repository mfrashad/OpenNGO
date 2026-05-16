import { NextRequest, NextResponse } from 'next/server'
import { listCompanies } from '@/lib/data'

export function GET(req: NextRequest) {
  const s = req.nextUrl.searchParams
  const results = listCompanies({
    q: s.get('q') ?? undefined,
    location: s.get('location') ?? undefined,
    sector: s.get('sector') ?? undefined,
    category: s.get('category') ?? undefined,
    limit: s.has('limit') ? Number(s.get('limit')) : 24,
    offset: s.has('offset') ? Number(s.get('offset')) : 0,
  })
  return NextResponse.json(results)
}
