import { NextRequest, NextResponse } from 'next/server'
import { listTaxonomy } from '@/lib/data'

export function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ taxonomy: string }> }
) {
  return params.then(({ taxonomy }) => {
    return NextResponse.json(listTaxonomy(taxonomy))
  })
}
