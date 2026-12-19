'use client'
import { useState, useCallback, useEffect } from 'react'

// ── host — dynamic, reads window.location.origin after hydration ─────────────

function useHost() {
  const [host, setHost] = useState('')
  useEffect(() => { setHost(window.location.origin) }, [])
  return host
}

type TaxonomyTerm = { term_slug: string; term_label: string }

type ParamDef = {
  name: string
  type: 'text' | 'number' | 'select' | 'taxonomy'
  taxonomy?: string
  placeholder?: string
  required?: boolean
  options?: string[]
}

type Endpoint = {
  id: string
  label: string
  path: string
  params: ParamDef[]
}

const ENDPOINTS: Endpoint[] = [
  {
    id: 'companies',
    label: 'List NGOs',
    path: '/api/v1/companies',
    params: [
      { name: 'q', type: 'text', placeholder: 'education' },
      { name: 'location', type: 'taxonomy', taxonomy: 'location', placeholder: 'kuala-lumpur' },
      { name: 'type', type: 'taxonomy', taxonomy: 'company-type', placeholder: 'ngo' },
      { name: 'category', type: 'taxonomy', taxonomy: 'category', placeholder: 'child-poverty' },
      { name: 'limit', type: 'number', placeholder: '6' },
      { name: 'offset', type: 'number', placeholder: '0' },
    ],
  },
  {
    id: 'jobs',
    label: 'List volunteer roles',
    path: '/api/v1/jobs',
    params: [
      { name: 'q', type: 'text', placeholder: 'teaching' },
      { name: 'location', type: 'taxonomy', taxonomy: 'location', placeholder: 'kuala-lumpur' },
      { name: 'category', type: 'taxonomy', taxonomy: 'category', placeholder: 'child-poverty' },
      { name: 'limit', type: 'number', placeholder: '6' },
    ],
  },
  {
    id: 'listing',
    label: 'Get NGO by slug',
    path: '/api/v1/listings/{slug}',
    params: [
      { name: 'slug', type: 'text', placeholder: 'kechara-soup-kitchen', required: true },
    ],
  },
  {
    id: 'taxonomy',
    label: 'Taxonomy terms',
    path: '/api/v1/taxonomies/{taxonomy}',
    params: [
      { name: 'taxonomy', type: 'select', options: ['location', 'category', 'company-type', 'job-qualification', 'job-vacancy-type'], required: true },
    ],
  },
]

function buildUrl(host: string, endpoint: Endpoint, values: Record<string, string>): string {
  let path = endpoint.path
  const query: string[] = []
  for (const p of endpoint.params) {
    const val = values[p.name]?.trim()
    if (!val) continue
    if (path.includes(`{${p.name}}`)) {
      path = path.replace(`{${p.name}}`, encodeURIComponent(val))
    } else {
      query.push(`${p.name}=${encodeURIComponent(val)}`)
    }
  }
  return `${host}${path}${query.length ? '?' + query.join('&') : ''}`
}

type SnippetLang = 'cURL' | 'Python' | 'Node.js'

function buildSnippet(lang: SnippetLang, host: string, endpoint: Endpoint, values: Record<string, string>): string {
  const url = buildUrl(host, endpoint, values)
  if (lang === 'cURL') return `curl "${url}"`
  if (lang === 'Python') return `import requests\n\nres = requests.get("${url}")\nprint(res.json())`
  return `const res = await fetch("${url}");\nconst data = await res.json();\nconsole.log(data);`
}

// ── Agent-ready API docs ──────────────────────────────────────────────────────

const AGENT_DOCS = `# Open NGO Directory — REST API Reference

Base URL: https://www.openngo.my/api/v1
No API key required. All endpoints return JSON.
Full OpenAPI 3.1 spec: https://www.openngo.my/api/openapi.json

## Endpoints

### GET /companies
List Malaysian NGOs.

Query params:
- q          (string)  Keyword search (name, description)
- location   (string)  Location slug, e.g. "kuala-lumpur", "selangor"
- type       (string)  Org-type slug, e.g. "ngo", "social-enterprise"
- category   (string)  Cause slug, e.g. "child-poverty", "refugees"
- limit      (number)  Results per page (default 24, max 100)
- offset     (number)  Pagination offset (default 0)

### GET /jobs
List volunteer roles. Params: q, location, category, limit, offset.

### GET /listings/{slug}
Get a single NGO or job listing by its slug.

### GET /taxonomies/{taxonomy}
taxonomy values: "location" | "category" | "company-type" | "job-qualification" | "job-vacancy-type"

## Response envelope
Collections: { "data": [...], "meta": { "total": 190, "limit": 24, "offset": 0 } }
Single:      { "data": { ... } }
Errors:      { "error": { "code": "not_found", "message": "..." } }

## Quick examples
GET /companies?q=education&location=kuala-lumpur&limit=5
GET /companies?type=ngo&category=refugees
GET /listings/kechara-soup-kitchen
GET /taxonomies/category

## License
Data sourced from wikiimpact.com. Licensed CC BY-NC 4.0.
Free for non-commercial use with attribution.
`.trim()

// ── MCP agents ───────────────────────────────────────────────────────────────

type McpAgent = {
  id: string
  label: string
  type: 'command' | 'json'
  content: (host: string) => string
  hint: string
}

const MCP_AGENTS: McpAgent[] = [
  {
    id: 'claude-code',
    label: 'Claude Code',
    type: 'command',
    content: (host) => `claude mcp add ngo-directory --transport http ${host}/api/mcp`,
    hint: 'Run in your terminal',
  },
  {
    id: 'cursor',
    label: 'Cursor',
    type: 'json',
    content: (host) => JSON.stringify(
      { mcpServers: { 'ngo-directory': { url: `${host}/api/mcp` } } },
      null, 2
    ),
    hint: 'Add to .cursor/mcp.json',
  },
  {
    id: 'claude-desktop',
    label: 'Claude Desktop',
    type: 'json',
    content: (host) => JSON.stringify(
      { mcpServers: { 'ngo-directory': { url: `${host}/api/mcp` } } },
      null, 2
    ),
    hint: 'Add to claude_desktop_config.json',
  },
  {
    id: 'windsurf',
    label: 'Windsurf',
    type: 'json',
    content: (host) => JSON.stringify(
      { mcpServers: { 'ngo-directory': { url: `${host}/api/mcp` } } },
      null, 2
    ),
    hint: 'Add to ~/.codeium/windsurf/mcp_config.json',
  },
]

// ── sub-components ───────────────────────────────────────────────────────────

function CopyButton({ text, small }: { text: string; small?: boolean }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }
  return (
    <button
      onClick={copy}
      className={`shrink-0 font-medium transition-colors ${small ? 'text-[10px] px-2 py-0.5 rounded' : 'text-xs px-2.5 py-1 rounded-md'}`}
      style={{ background: 'var(--color-accent-soft)', color: 'var(--color-accent)' }}
    >
      {copied ? '✓' : 'Copy'}
    </button>
  )
}

function DarkCode({ children, copyText }: { children: string; copyText?: string }) {
  return (
    <div
      className="relative rounded-lg p-4 text-xs font-mono leading-relaxed overflow-x-auto"
      style={{ background: '#1c1917', color: '#e8d5c0' }}
    >
      <pre className="whitespace-pre-wrap break-all pr-8">{children}</pre>
      {copyText !== undefined && (
        <button
          onClick={() => navigator.clipboard.writeText(copyText ?? children)}
          className="absolute top-3 right-3 text-[#a89880] hover:text-[#e8d5c0] transition-colors"
          title="Copy"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <rect x="4" y="4" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.2"/>
            <path d="M2 10V2.5A.5.5 0 0 1 2.5 2H10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
          </svg>
        </button>
      )}
    </div>
  )
}

// ── Agent docs copy ───────────────────────────────────────────────────────────

function AgentDocsCopy() {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard.writeText(AGENT_DOCS).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    })
  }

  return (
    <div
      className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-lg px-4 py-3 border"
      style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border)' }}
    >
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-[var(--color-fg)] leading-snug">
          Copy API reference for your AI agent
        </p>
        <p className="text-xs text-[var(--color-fg-muted)] mt-0.5 leading-snug">
          Paste into Claude, ChatGPT, or any agent to give it full API context.
        </p>
      </div>
      <button
        onClick={copy}
        className="flex items-center justify-center gap-1.5 px-3.5 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap w-full sm:w-auto"
        style={
          copied
            ? { background: 'rgba(34,197,94,0.15)', color: '#16a34a' }
            : { background: 'var(--color-accent)', color: 'var(--color-surface)' }
        }
      >
        {copied ? (
          <>
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
              <path d="M2 7l3.5 3.5L11 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Copied!
          </>
        ) : (
          <>
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
              <rect x="4" y="4" width="7" height="7" rx="1.2" stroke="currentColor" strokeWidth="1.3"/>
              <path d="M2 9V2.5A.5.5 0 0 1 2.5 2H9" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
            </svg>
            Copy docs
          </>
        )}
      </button>
    </div>
  )
}

// ── API Tester ───────────────────────────────────────────────────────────────

// ── Taxonomy combobox ─────────────────────────────────────────────────────────

function TaxonomyCombobox({
  terms, value, onChange, placeholder,
}: {
  terms: TaxonomyTerm[]
  value: string
  onChange: (v: string) => void
  placeholder?: string
}) {
  const [input, setInput] = useState(value)
  const [open, setOpen] = useState(false)

  const filtered = input
    ? terms.filter(t =>
        t.term_label.toLowerCase().includes(input.toLowerCase()) ||
        t.term_slug.includes(input.toLowerCase())
      )
    : terms

  const handleSelect = (slug: string) => {
    setInput(slug)
    onChange(slug)
    setOpen(false)
  }

  return (
    <div className="relative">
      <input
        type="text"
        placeholder={placeholder}
        value={input}
        onChange={e => { setInput(e.target.value); onChange(e.target.value); setOpen(true) }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        className="w-full px-2.5 py-1.5 text-sm rounded-md border border-[var(--color-border)] outline-none text-[var(--color-fg)] placeholder:text-[var(--color-fg-muted)]"
        style={{ background: 'var(--color-surface)', fontFamily: 'var(--font-mono)' }}
      />
      {open && filtered.length > 0 && (
        <div
          className="absolute z-50 top-full left-0 right-0 mt-0.5 rounded-md border border-[var(--color-border)] overflow-hidden shadow-md max-h-44 overflow-y-auto"
          style={{ background: 'var(--color-surface)' }}
        >
          {filtered.slice(0, 12).map(t => (
            <button
              key={t.term_slug}
              onMouseDown={() => handleSelect(t.term_slug)}
              className="w-full flex items-center justify-between gap-2 px-3 py-1.5 text-left text-xs hover:bg-[var(--color-accent-soft)] transition-colors"
            >
              <span className="text-[var(--color-fg)]">{t.term_label}</span>
              <span className="text-[var(--color-fg-muted)] shrink-0" style={{ fontFamily: 'var(--font-mono)' }}>{t.term_slug}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ── API Tester ───────────────────────────────────────────────────────────────

function ApiTester() {
  const host = useHost()
  const [endpointIdx, setEndpointIdx] = useState(0)
  const [values, setValues] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<number | null>(null)
  const [response, setResponse] = useState<string | null>(null)
  const [snippetLang, setSnippetLang] = useState<SnippetLang>('cURL')
  const [taxonomies, setTaxonomies] = useState<Record<string, TaxonomyTerm[]>>({})

  useEffect(() => {
    Promise.all([
      fetch('/api/v1/taxonomies/location').then(r => r.json()).then(j => j.data ?? []),
      fetch('/api/v1/taxonomies/company-type').then(r => r.json()).then(j => j.data ?? []),
      fetch('/api/v1/taxonomies/category').then(r => r.json()).then(j => j.data ?? []),
    ]).then(([location, companyType, category]) => {
      setTaxonomies({ location, 'company-type': companyType, category })
    }).catch(() => {})
  }, [])

  const endpoint = ENDPOINTS[endpointIdx]

  const handleEndpointChange = (idx: number) => {
    setEndpointIdx(idx)
    setValues({})
    setStatus(null)
    setResponse(null)
  }

  const send = useCallback(async () => {
    setLoading(true)
    setStatus(null)
    setResponse(null)
    try {
      const url = buildUrl(host, endpoint, values)
      const res = await fetch(url)
      setStatus(res.status)
      const data = await res.json()
      setResponse(JSON.stringify(data, null, 2))
    } catch {
      setStatus(0)
      setResponse('Could not reach the API.')
    } finally {
      setLoading(false)
    }
  }, [endpoint, values, host])

  const snippet = buildSnippet(snippetLang, host, endpoint, values)

  return (
    <div className="flex flex-col gap-4">
      {/* Copy for AI agent */}
      <AgentDocsCopy />

      {/* Endpoint selector */}
      <div>
        <label className="block text-[10px] font-semibold uppercase tracking-widest text-[var(--color-fg-muted)] mb-1.5" style={{ fontFamily: 'var(--font-mono)' }}>
          Endpoint
        </label>
        <div className="flex items-center gap-2 rounded-lg border border-[var(--color-border)] p-2 overflow-hidden" style={{ background: 'var(--color-bg)' }}>
          <span
            className="text-xs font-bold px-2 py-0.5 rounded shrink-0"
            style={{ background: 'var(--color-accent)', color: 'var(--color-surface)', fontFamily: 'var(--font-mono)' }}
          >
            GET
          </span>
          <select
            value={endpointIdx}
            onChange={e => handleEndpointChange(Number(e.target.value))}
            className="flex-1 min-w-0 text-sm bg-transparent outline-none cursor-pointer text-[var(--color-fg)]"
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            {ENDPOINTS.map((ep, i) => (
              <option key={ep.id} value={i}>{ep.label} — {ep.path}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Params */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {endpoint.params.map(param => (
          <div key={param.name}>
            <label className="block text-[10px] font-semibold text-[var(--color-fg-muted)] mb-1" style={{ fontFamily: 'var(--font-mono)' }}>
              {param.name}{param.required ? '' : ' '}
              {!param.required && <span className="opacity-50">(optional)</span>}
            </label>
            {param.type === 'taxonomy' ? (
              <TaxonomyCombobox
                terms={taxonomies[param.taxonomy!] ?? []}
                value={values[param.name] ?? ''}
                onChange={val => setValues(v => ({ ...v, [param.name]: val }))}
                placeholder={param.placeholder}
              />
            ) : param.type === 'select' ? (
              <select
                value={values[param.name] ?? param.options?.[0] ?? ''}
                onChange={e => setValues(v => ({ ...v, [param.name]: e.target.value }))}
                className="w-full px-2.5 py-1.5 text-sm rounded-md border border-[var(--color-border)] outline-none text-[var(--color-fg)]"
                style={{ background: 'var(--color-surface)', fontFamily: 'var(--font-mono)' }}
              >
                {param.options?.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            ) : (
              <input
                type={param.type === 'number' ? 'number' : 'text'}
                placeholder={param.placeholder}
                value={values[param.name] ?? ''}
                onChange={e => setValues(v => ({ ...v, [param.name]: e.target.value }))}
                className="w-full px-2.5 py-1.5 text-sm rounded-md border border-[var(--color-border)] outline-none text-[var(--color-fg)] placeholder:text-[var(--color-fg-muted)]"
                style={{ background: 'var(--color-surface)', fontFamily: 'var(--font-mono)' }}
              />
            )}
          </div>
        ))}
      </div>

      {/* Send button */}
      <button
        onClick={send}
        disabled={loading}
        className="w-full py-2.5 text-sm font-semibold rounded-lg transition-opacity flex items-center justify-center gap-2"
        style={{ background: 'var(--color-accent)', color: 'var(--color-surface)', opacity: loading ? 0.7 : 1 }}
      >
        {loading ? (
          <svg className="animate-spin" width="14" height="14" viewBox="0 0 14 14" fill="none">
            <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.5" strokeDasharray="10 6"/>
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M2 7h10M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
        {loading ? 'Sending…' : 'Send'}
      </button>

      {/* Response */}
      {status !== null && (
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--color-fg-muted)]" style={{ fontFamily: 'var(--font-mono)' }}>
              Status
            </span>
            <span
              className="text-xs font-bold px-2 py-0.5 rounded-full"
              style={{
                background: status >= 200 && status < 300 ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)',
                color: status >= 200 && status < 300 ? '#16a34a' : '#dc2626',
              }}
            >
              {status === 0 ? 'ERR' : status}
            </span>
          </div>
          <div
            className="rounded-lg overflow-auto max-h-48"
            style={{ background: '#1c1917' }}
          >
            <div className="flex items-center justify-between px-3 py-2 border-b border-[#2e2620]">
              <span className="text-[10px] text-[#a89880]" style={{ fontFamily: 'var(--font-mono)' }}>Response</span>
              {response && <CopyButton text={response} small />}
            </div>
            <pre
              className="p-3 text-xs leading-relaxed overflow-x-auto whitespace-pre-wrap break-all"
              style={{ color: '#e8d5c0', fontFamily: 'var(--font-mono)' }}
            >
              {response}
            </pre>
          </div>
        </div>
      )}

      {/* Code snippet */}
      <div>
        <div className="flex flex-wrap items-center gap-1 mb-2">
          <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--color-fg-muted)] mr-2" style={{ fontFamily: 'var(--font-mono)' }}>
            Code snippet
          </span>
          {(['cURL', 'Python', 'Node.js'] as SnippetLang[]).map(lang => (
            <button
              key={lang}
              onClick={() => setSnippetLang(lang)}
              className="text-xs px-2.5 py-1 rounded-md transition-colors"
              style={
                snippetLang === lang
                  ? { background: 'var(--color-accent)', color: 'var(--color-surface)' }
                  : { background: 'var(--color-sidebar)', color: 'var(--color-fg-muted)', border: '1px solid var(--color-border)' }
              }
            >
              {lang}
            </button>
          ))}
        </div>
        <DarkCode copyText={snippet}>{snippet}</DarkCode>
      </div>
    </div>
  )
}

// ── OpenAPI Spec Section ─────────────────────────────────────────────────────

function SpecSection() {
  const [spec, setSpec] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/openapi.json')
      .then(r => r.json())
      .then(j => setSpec(JSON.stringify(j, null, 2)))
      .catch(() => setSpec('Failed to load spec.'))
      .finally(() => setLoading(false))
  }, [])

  const specUrl = `${typeof window !== 'undefined' ? window.location.origin : 'https://www.openngo.my'}/api/openapi.json`

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed flex-1">
          OpenAPI 3.1 spec. Import into Swagger UI, Postman, or any OpenAPI-compatible tool.
        </p>
        <div className="flex gap-2 shrink-0">
          {spec && <CopyButton text={spec} />}
          <a
            href="/api/openapi.json"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs px-2.5 py-1 rounded-md font-medium transition-colors"
            style={{ background: 'var(--color-sidebar)', color: 'var(--color-fg)', border: '1px solid var(--color-border)' }}
          >
            Open ↗
          </a>
        </div>
      </div>
      <div
        className="rounded-lg overflow-auto max-h-96 text-xs font-mono leading-relaxed"
        style={{ background: '#1c1917', color: '#e8d5c0' }}
      >
        <div className="flex items-center justify-between px-3 py-2 border-b border-[#2e2620] sticky top-0" style={{ background: '#1c1917' }}>
          <span className="text-[10px] text-[#a89880]">GET {specUrl}</span>
        </div>
        {loading ? (
          <p className="p-4 text-[#a89880]">Loading…</p>
        ) : (
          <pre className="p-3 whitespace-pre-wrap break-all">{spec}</pre>
        )}
      </div>
    </div>
  )
}

// ── MCP Section ──────────────────────────────────────────────────────────────

function McpSection() {
  const host = useHost()
  const [agentIdx, setAgentIdx] = useState(0)
  const agent = MCP_AGENTS[agentIdx]
  const content = agent.content(host)

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed">
        Connect any AI agent to this directory via the Model Context Protocol. Choose your agent below.
      </p>

      {/* Agent tabs */}
      <div className="flex flex-wrap gap-1.5">
        {MCP_AGENTS.map((a, i) => (
          <button
            key={a.id}
            onClick={() => setAgentIdx(i)}
            className="text-sm px-3 py-1.5 rounded-lg transition-colors"
            style={
              agentIdx === i
                ? { background: 'var(--color-accent)', color: 'var(--color-surface)' }
                : { background: 'var(--color-sidebar)', color: 'var(--color-fg)', border: '1px solid var(--color-border)' }
            }
          >
            {a.label}
          </button>
        ))}
      </div>

      {/* Instruction */}
      <div>
        <p className="text-xs text-[var(--color-fg-muted)] mb-2">
          {agent.type === 'command' ? `${agent.hint}:` : `Add to ${agent.hint}:`}
        </p>
        <DarkCode copyText={content}>{content}</DarkCode>
      </div>

      {/* Tools reminder */}
      <div
        className="rounded-lg p-3 border border-[var(--color-border)]"
        style={{ background: 'var(--color-bg)' }}
      >
        <p className="text-xs font-semibold text-[var(--color-fg)] mb-1.5" style={{ fontFamily: 'var(--font-mono)' }}>
          Available tools
        </p>
        <div className="space-y-1">
          {[
            ['search_ngos', 'Search by keyword, location, sector'],
            ['get_ngo', 'Fetch a single NGO by slug'],
            ['list_taxonomy', 'List locations, sectors, or company types'],
          ].map(([name, desc]) => (
            <div key={name} className="flex items-start gap-2">
              <code
                className="text-[11px] px-1.5 py-0.5 rounded shrink-0"
                style={{ background: 'var(--color-accent-soft)', color: 'var(--color-accent)', fontFamily: 'var(--font-mono)' }}
              >
                {name}
              </code>
              <span className="text-xs text-[var(--color-fg-muted)]">{desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Shared banner footer ──────────────────────────────────────────────────────

function BannerFooter() {
  return (
    <div className="px-6 py-4 border-t border-[var(--color-border)] space-y-3" style={{ background: 'var(--color-bg)' }}>
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <a
          href="https://github.com/mfrashad/OpenNGO"
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-semibold rounded-lg px-4 py-2 transition-opacity hover:opacity-85 text-center sm:text-left"
          style={{ background: 'var(--color-accent)', color: 'var(--color-surface)' }}
        >
          ★ Contribute on GitHub
        </a>
        <span className="text-xs text-[var(--color-fg-muted)]">
          Data is open — crowdsource fixes and additions.
        </span>
      </div>
      <p className="text-xs text-[var(--color-fg-muted)] leading-relaxed">
        <span className="font-medium text-[var(--color-fg)]">License notice:</span>{' '}
        Data sourced from{' '}
        <a href="https://www.wikiimpact.com" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-[var(--color-fg)] transition-colors">
          wikiimpact.com
        </a>{' '}
        and licensed under{' '}
        <a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-[var(--color-fg)] transition-colors">
          CC BY-NC 4.0
        </a>
        . Free for non-commercial use with attribution. For commercial use, contact{' '}
        <a href="https://www.wikiimpact.com/contact" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-[var(--color-fg)] transition-colors">
          WikiImpact
        </a>
        .
      </p>
    </div>
  )
}

// ── Inner content (tabs + body) ───────────────────────────────────────────────

type BannerTab = 'api' | 'mcp' | 'spec'

const TAB_LABELS: Record<BannerTab, string> = { api: '⚡ REST API', mcp: '🤖 MCP Server', spec: '📄 OpenAPI Spec' }

function ApiBannerInner({ tab, onTabChange }: { tab: BannerTab; onTabChange: (t: BannerTab) => void }) {
  return (
    <div className="rounded-xl border border-[var(--color-border)] overflow-hidden" style={{ background: 'var(--color-surface)' }}>
      {/* Header */}
      <div className="px-6 pt-5 pb-0 border-b border-[var(--color-border)]">
        <h2 className="font-bold text-xl text-[var(--color-fg)] mb-1" style={{ letterSpacing: '-0.02em' }}>
          Build on top of this data.
        </h2>
        <p className="text-sm text-[var(--color-fg-muted)] mb-4">
          Open, crowdsourced, free to use. No API key required.
        </p>
        {/* Tabs */}
        <div className="flex gap-1 flex-wrap">
          {(['api', 'mcp', 'spec'] as BannerTab[]).map(t => (
            <button
              key={t}
              onClick={() => onTabChange(t)}
              className="px-4 py-2 text-sm font-medium rounded-t-lg transition-colors -mb-px"
              style={
                tab === t
                  ? { background: 'var(--color-surface)', color: 'var(--color-accent)', borderTop: '1px solid var(--color-border)', borderLeft: '1px solid var(--color-border)', borderRight: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-surface)' }
                  : { color: 'var(--color-fg-muted)' }
              }
            >
              {TAB_LABELS[t]}
            </button>
          ))}
        </div>
      </div>

      {/* Tab body */}
      <div className="p-4 sm:p-6">
        {tab === 'api' ? <ApiTester /> : tab === 'mcp' ? <McpSection /> : <SpecSection />}
      </div>

      <BannerFooter />
    </div>
  )
}

// ── Collapsible version (for use above the directory) ────────────────────────

export function CollapsibleApiBanner() {
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState<BannerTab>('api')

  useEffect(() => {
    if (window.location.hash === '#api') setOpen(true)
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{ tab?: BannerTab }>).detail
      if (detail?.tab) setTab(detail.tab)
      setOpen(true)
      document.getElementById('api')?.scrollIntoView({ behavior: 'smooth' })
    }
    window.addEventListener('open-api-panel', handler)
    return () => window.removeEventListener('open-api-panel', handler)
  }, [])

  return (
    <div id="api" className="mb-6">
      {/* Trigger */}
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-sm transition-colors"
        style={{
          background: open ? 'var(--color-surface)' : 'var(--color-bg)',
          borderColor: open ? 'var(--color-border-strong)' : 'var(--color-border)',
          borderBottomLeftRadius: open ? 0 : undefined,
          borderBottomRightRadius: open ? 0 : undefined,
        }}
      >
        <svg
          width="14" height="14" viewBox="0 0 14 14" fill="none"
          className="shrink-0 transition-transform duration-200"
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)', color: 'var(--color-fg-muted)' }}
        >
          <path d="M2 5l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <span
            className="text-[10px] font-bold px-2 py-0.5 rounded shrink-0"
            style={{ background: 'var(--color-accent)', color: 'var(--color-surface)', fontFamily: 'var(--font-mono)' }}
          >
            API
          </span>
          <span className="font-semibold text-[var(--color-fg)] truncate">REST API & MCP Server</span>
          <span className="text-xs text-[var(--color-fg-muted)] hidden sm:inline shrink-0">· No key required · Open data</span>
        </div>
      </button>

      {/* Collapsible panel */}
      {open && (
        <div className="border border-t-0 border-[var(--color-border-strong)] rounded-b-xl overflow-hidden">
          <ApiBannerInner tab={tab} onTabChange={setTab} />
        </div>
      )}
    </div>
  )
}

// ── Standalone version (kept for other pages) ─────────────────────────────────

export function ApiBanner() {
  const [tab, setTab] = useState<BannerTab>('api')
  return (
    <section className="max-w-3xl mx-auto my-16 px-4 sm:px-6">
      <ApiBannerInner tab={tab} onTabChange={setTab} />
    </section>
  )
}

// ── Link that opens the collapsible panel ─────────────────────────────────────

export function ApiPanelLink({ children, className, style, tab }: { children: React.ReactNode; className?: string; style?: React.CSSProperties; tab?: BannerTab }) {
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault()
    window.dispatchEvent(new CustomEvent('open-api-panel', { detail: { tab: tab ?? 'api' } }))
  }
  return (
    <a href="#api" onClick={handleClick} className={className} style={style}>
      {children}
    </a>
  )
}
