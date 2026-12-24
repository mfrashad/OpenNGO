// Only suggest an English equivalent for a complete Malay search term.
export const englishTerms = new Map([
  ['pendidikan', 'education'],
  ['kesihatan', 'health'],
  ['makanan', 'food'],
  ['komuniti', 'community'],
  ['wanita', 'women'],
  ['alam sekitar', 'environment'],
  ['kanak-kanak', 'children'],
  ['belia', 'youth'],
  ['sukarelawan', 'volunteer'],
  ['kebajikan', 'welfare'],
])

export function englishFor(query: string) {
  return englishTerms.get(query.trim().toLowerCase())
}
