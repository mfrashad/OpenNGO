import { NextRequest, NextResponse } from 'next/server'
import { listCompanies } from '@/lib/data'
import { parseLimit, parseOffset, isApiError } from '@/lib/validate'

export function GET(req: NextRequest) {
  const s = req.nextUrl.searchParams

  const limit = parseLimit(s.get('limit'))
  if (isApiError(limit)) return NextResponse.json({ error: limit }, { status: 400 })

  const offset = parseOffset(s.get('offset'))
  if (isApiError(offset)) return NextResponse.json({ error: offset }, { status: 400 })

  const { items, total } = listCompanies({
    q: s.get('q') ?? undefined,
    includeEnglish: s.get('include_english') === 'true',
    location: s.get('location') ?? undefined,
    type: s.get('type') ?? undefined,
    category: s.get('category') ?? undefined,
    limit,
    offset,
  })

  return NextResponse.json({ data: items, meta: { total, limit, offset } })
}
