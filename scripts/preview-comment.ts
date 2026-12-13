/**
 * Turns a preview artifact into the PR comment. Runs in preview-comment.yml
 * with write access, so it treats the artifact as untrusted: only files named
 * like <key>-<variant>-<theme>.png that really are PNGs, and only manifest
 * fields that match those names, make it into the comment.
 *
 *   node scripts/preview-comment.ts <artifact-dir> --list      # PNGs to publish
 *   node scripts/preview-comment.ts <artifact-dir> <image-base-url> > comment.md
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { KEY } from './lib/brands.ts'

export const MARKER = '<!-- legal-logos-preview -->'
const FILE = /^([a-z][a-z0-9]*(?:[-_][a-z0-9]+)*)-(icon|logo)-(light|dark)\.png$/
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
const MAX_PNG = 2 * 1024 * 1024

/** The artifact's files that are named like a preview and really are PNGs. */
export function validPngs(dir: string): string[] {
  return readdirSync(dir)
    .filter((f) => {
      if (!FILE.test(f)) return false
      const bytes = readFileSync(join(dir, f))
      return bytes.length <= MAX_PNG && bytes.subarray(0, 8).equals(PNG)
    })
    .sort()
}

export function comment(dir: string, imageBase: string): string {
  const pngs = new Set(validPngs(dir))
  let manifest: { items?: unknown; skipped?: unknown; removed?: unknown } = {}
  try {
    manifest = JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8'))
  } catch {}
  const list = (v: unknown) => (Array.isArray(v) ? v : [])
  const rows: string[] = []
  for (const item of list(manifest.items)) {
    const { key, variant } = item as { key?: unknown; variant?: unknown }
    if (typeof key !== 'string' || !KEY.test(key) || (variant !== 'icon' && variant !== 'logo')) continue
    const light = `${key}-${variant}-light.png`
    const dark = `${key}-${variant}-dark.png`
    if (!pngs.has(light) || !pngs.has(dark)) continue
    rows.push(`| \`${key}\` | ${variant} | <img src="${imageBase}/${light}" height="64"> | <img src="${imageBase}/${dark}" height="64"> |`)
  }
  const keys = (v: unknown) => list(v).filter((k): k is string => typeof k === 'string' && KEY.test(k))
  const skipped = list(manifest.skipped)
    .map((s) => (s as { key?: unknown }).key)
    .filter((k): k is string => typeof k === 'string' && KEY.test(k))
  const removed = keys(manifest.removed)
  const lines = [MARKER, '### Logo preview', '']
  if (rows.length) {
    lines.push('| Brand | Mark | Light | Dark |', '| --- | --- | --- | --- |', ...rows, '')
  } else {
    lines.push('No icon or logo changes to show.', '')
  }
  if (skipped.length) lines.push(`Not rendered (they fail the checks): ${skipped.map((k) => `\`${k}\``).join(', ')}`, '')
  if (removed.length) lines.push(`Removed: ${removed.map((k) => `\`${k}\``).join(', ')}`, '')
  lines.push('Rendered from this pull request with resvg. Dark mode applies each `dark:` class.')
  return `${lines.join('\n')}\n`
}

if (import.meta.main) {
  const [dir, imageBase] = process.argv.slice(2)
  if (dir && imageBase === '--list') {
    process.stdout.write(validPngs(dir).map((f) => `${f}\n`).join(''))
    process.exit(0)
  }
  if (!dir || !imageBase || !/^https:\/\/[\w./-]+$/.test(imageBase)) {
    console.error('Usage: node scripts/preview-comment.ts <artifact-dir> <https image base>')
    process.exit(2)
  }
  process.stdout.write(comment(dir, imageBase))
}
