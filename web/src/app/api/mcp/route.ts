import { NextRequest, NextResponse } from 'next/server'
import { listCompanies, listJobs, getListing, listTaxonomy } from '@/lib/data'

const TOOLS = [
  {
    name: 'search_ngos',
    description: 'Search Malaysian NGOs and volunteer roles by keyword, location, or cause.',
    inputSchema: {
      type: 'object',
      properties: {
        q:        { type: 'string',  description: 'Keyword search (name, description)' },
        location: { type: 'string',  description: 'Location slug, e.g. "kuala-lumpur"' },
        type:     { type: 'string',  description: 'Organisation type slug, e.g. "ngo", "social-enterprise". Companies only.' },
        category: { type: 'string',  description: 'Cause slug, e.g. "education", "child-poverty"' },
        kind:     { type: 'string',  enum: ['company', 'job'], description: '"company" for NGOs, "job" for volunteer roles' },
        limit:    { type: 'number',  description: 'Max results (default 10, max 100)' },
      },
    },
  },
  {
    name: 'get_ngo',
    description: 'Get full details of a single NGO or volunteer role by its slug.',
    inputSchema: {
      type: 'object',
      properties: {
        slug: { type: 'string', description: 'Listing slug, e.g. "kechara-soup-kitchen"' },
      },
      required: ['slug'],
    },
  },
  {
    name: 'list_taxonomy',
    description: 'List all valid filter values for location, category, or company-type.',
    inputSchema: {
      type: 'object',
      properties: {
        taxonomy: { type: 'string', enum: ['location', 'category', 'company-type', 'job-qualification', 'job-vacancy-type'] },
      },
      required: ['taxonomy'],
    },
  },
]

function callTool(name: string, args: Record<string, unknown>) {
  if (name === 'search_ngos') {
    const p = {
      q:        args.q        as string | undefined,
      location: args.location as string | undefined,
      type:     args.type     as string | undefined,
      category: args.category as string | undefined,
      limit:    (args.limit   as number | undefined) ?? 10,
    }
    const kind = args.kind as string | undefined
    if (kind === 'job')     return listJobs(p).items
    if (kind === 'company') return listCompanies(p).items
    return [
      ...listCompanies(p).items,
      ...listJobs({ ...p, limit: Math.floor((p.limit ?? 10) / 2) }).items,
    ]
  }
  if (name === 'get_ngo') return getListing(args.slug as string)
  if (name === 'list_taxonomy') return listTaxonomy(args.taxonomy as string)
  throw new Error(`Unknown tool: ${name}`)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { id, method, params } = body

  if (method === 'initialize') {
    return NextResponse.json({
      jsonrpc: '2.0', id,
      result: {
        protocolVersion: '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: { name: 'openngo', version: '1.0.0' },
      },
    })
  }

  if (method === 'notifications/initialized') {
    return new NextResponse(null, { status: 204 })
  }

  if (method === 'tools/list') {
    return NextResponse.json({ jsonrpc: '2.0', id, result: { tools: TOOLS } })
  }

  if (method === 'tools/call') {
    try {
      const result = callTool(params.name, params.arguments ?? {})
      return NextResponse.json({
        jsonrpc: '2.0', id,
        result: { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] },
      })
    } catch (err) {
      return NextResponse.json({
        jsonrpc: '2.0', id,
        error: { code: -32601, message: String(err) },
      })
    }
  }

  return NextResponse.json({ jsonrpc: '2.0', id, result: {} })
}
