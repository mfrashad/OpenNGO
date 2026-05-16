import { NextRequest, NextResponse } from 'next/server'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

const CACHE = {
  'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=86400',
}

export function middleware(req: NextRequest) {
  if (req.method === 'OPTIONS') {
    return new NextResponse(null, { status: 204, headers: CORS })
  }
  const res = NextResponse.next()
  for (const [k, v] of Object.entries({ ...CORS, ...CACHE })) {
    res.headers.set(k, v)
  }
  return res
}

export const config = {
  matcher: ['/api/v1/:path*', '/api/openapi.json'],
}
