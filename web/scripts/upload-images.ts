#!/usr/bin/env bun
/**
 * Upload local image cache to Vercel Blob and rewrite logo_url / banner_url
 * in the bundled JSON data files.
 *
 * Usage:
 *   BLOB_READ_WRITE_TOKEN=... bun run scripts/upload-images.ts
 *
 * The script is idempotent: files already in Blob are skipped (checked by
 * pathname via list()), so re-runs only upload new images.
 */

import { put, list } from '@vercel/blob'
import { readFileSync, readdirSync, statSync, writeFileSync, existsSync } from 'fs'
import { join, extname } from 'path'

const REPO_ROOT = join(import.meta.dir, '..', '..')
const IMAGES_DIR = join(REPO_ROOT, 'data', 'images')
const DATA_DIR = join(import.meta.dir, '..', 'src', 'data')
const JSON_FILES = ['listings.json', 'companies.json', 'jobs.json']

const MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
}

async function getExistingBlobs(): Promise<Map<string, string>> {
  const map = new Map<string, string>()
  let cursor: string | undefined
  do {
    const res = await list({ prefix: 'images/', limit: 1000, ...(cursor ? { cursor } : {}) })
    for (const b of res.blobs) map.set(b.pathname, b.url)
    cursor = res.cursor
  } while (cursor)
  return map
}

interface ImageEntry {
  slug: string
  role: 'logo' | 'cover'
  localPath: string
  blobPath: string
  ext: string
}

function findImages(): ImageEntry[] {
  if (!existsSync(IMAGES_DIR)) {
    console.error(`Images directory not found: ${IMAGES_DIR}`)
    return []
  }
  const results: ImageEntry[] = []
  for (const slug of readdirSync(IMAGES_DIR)) {
    const slugDir = join(IMAGES_DIR, slug)
    if (!statSync(slugDir).isDirectory()) continue
    for (const file of readdirSync(slugDir)) {
      const role = file.startsWith('logo') ? 'logo' : file.startsWith('cover') ? 'cover' : null
      if (!role) continue
      const ext = extname(file).toLowerCase()
      if (!MIME[ext]) continue
      results.push({
        slug,
        role,
        localPath: join(slugDir, file),
        blobPath: `images/${slug}/${file}`,
        ext,
      })
    }
  }
  return results
}

async function main() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    console.error('Error: BLOB_READ_WRITE_TOKEN env var is required.')
    process.exit(1)
  }

  console.log('Fetching existing Vercel Blob entries...')
  const existing = await getExistingBlobs()
  console.log(`  ${existing.size} files already in Blob.`)

  const images = findImages()
  console.log(`  ${images.length} local images found.`)

  // slug/role -> blob URL
  const blobMap = new Map<string, string>()

  // Seed from already-uploaded blobs
  for (const [pathname, url] of existing) {
    const slug = pathname.split('/')[1]
    const file = pathname.split('/')[2]
    const role = file?.startsWith('logo') ? 'logo' : file?.startsWith('cover') ? 'cover' : null
    if (slug && role) blobMap.set(`${slug}/${role}`, url)
  }

  let uploaded = 0
  let skipped = 0

  for (const img of images) {
    const key = `${img.slug}/${img.role}`
    if (existing.has(img.blobPath)) {
      skipped++
      continue
    }
    try {
      const content = readFileSync(img.localPath)
      const blob = await put(img.blobPath, content, {
        access: 'public',
        addRandomSuffix: false,
        contentType: MIME[img.ext],
      })
      blobMap.set(key, blob.url)
      uploaded++
      if (uploaded % 50 === 0) console.log(`  Uploaded ${uploaded}...`)
    } catch (err) {
      console.warn(`  Warning: failed to upload ${img.blobPath}: ${err}`)
    }
  }

  console.log(`Upload complete. Uploaded: ${uploaded}, Skipped: ${skipped}.`)

  // Rewrite JSON files
  let rewrote = 0
  for (const file of JSON_FILES) {
    const filePath = join(DATA_DIR, file)
    if (!existsSync(filePath)) continue

    const records: Record<string, unknown>[] = JSON.parse(readFileSync(filePath, 'utf-8'))
    let changed = false

    for (const rec of records) {
      const slug = rec.slug as string
      const logoKey = `${slug}/logo`
      const coverKey = `${slug}/cover`

      if (blobMap.has(logoKey) && rec.logo_url !== blobMap.get(logoKey)) {
        rec.logo_url = blobMap.get(logoKey)
        changed = true
        rewrote++
      }
      if (blobMap.has(coverKey) && rec.banner_url !== blobMap.get(coverKey)) {
        rec.banner_url = blobMap.get(coverKey)
        changed = true
        rewrote++
      }
    }

    if (changed) {
      writeFileSync(filePath, JSON.stringify(records, null, 2), 'utf-8')
      console.log(`  Rewrote ${filePath}`)
    }
  }

  console.log(`Rewrote ${rewrote} URL fields across JSON files.`)
  console.log('Done.')
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
