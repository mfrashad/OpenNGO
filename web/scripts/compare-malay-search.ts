import { listCompanies } from '../src/lib/data'
import { englishTerms } from '../src/lib/malay-search'

const rows = []
for (const [malay, english] of englishTerms) {
  const bm = listCompanies({ q: malay }).total
  const en = listCompanies({ q: english }).total
  const either = listCompanies({ q: malay, includeEnglish: true }).total
  rows.push({ malay, english, bm, en, both: bm + en - either, either, added: either - bm })
}

console.log(`Keyword matches across ${listCompanies().total} organisations`)
console.table(rows)
