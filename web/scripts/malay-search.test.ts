import { expect, test } from 'bun:test'
import { listCompanies, listJobs } from '../src/lib/data'
import { englishFor, englishTerms } from '../src/lib/malay-search'
import type { SearchParams } from '../src/lib/types'

function slugs(params: SearchParams) {
  return listCompanies({ limit: Number.MAX_SAFE_INTEGER, ...params }).items.map(c => c.slug)
}

test('only whole Malay terms suggest a translation', () => {
  expect(englishFor('ALAM SEKITAR')).toBe('environment')
  expect(englishFor('kanak-kanak')).toBe('children')
  expect(slugs({ q: ' Pendidikan ', includeEnglish: true }))
    .toEqual(slugs({ q: 'pendidikan', includeEnglish: true }))
  for (const q of ['pendidikan awal', 'education', 'constructor', '']) {
    expect(englishFor(q)).toBeUndefined()
    expect(slugs({ q, includeEnglish: true })).toEqual(slugs({ q }))
  }
})

test('each pair keeps literal results first and appends only new matches', () => {
  for (const [q, english] of englishTerms) {
    const original = slugs({ q })
    const extra = slugs({ q: english }).filter(slug => !original.includes(slug))
    expect(slugs({ q, includeEnglish: false })).toEqual(original)
    expect(slugs({ q, includeEnglish: true })).toEqual([...original, ...extra])
  }
})

test('filter both terms before counting and paging the combined results', () => {
  const q = 'Pendidikan'
  for (const filters of [{}, { location: 'kuala-lumpur' }, { type: 'ngo' }, { category: 'education' }]) {
    const expected = [...new Set([...slugs({ q, ...filters }), ...slugs({ q: 'education', ...filters })])]
    const params = { ...filters, q, includeEnglish: true, limit: 2 }
    expect(listCompanies(params).total).toBe(expected.length)
    const pages = []
    for (let offset = 0; offset < expected.length; offset += params.limit) {
      pages.push(...slugs({ ...params, offset }))
    }
    expect(pages).toEqual(expected)
  }
})

test('job searches stay literal', () => {
  const q = 'pendidikan'
  expect(listJobs({ q, includeEnglish: true })).toEqual(listJobs({ q }))
})
