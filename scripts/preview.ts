/**
 * Renders the marks a pull request adds or changes, on light and dark, for
 * the preview comment:
 *
 *   node scripts/preview.ts <base-ref> [out-dir]
 *
 * Writes <out>/<key>-<icon|logo>-<light|dark>.png and <out>/manifest.json.
 * Runs on the pull request's own code with a read-only token; the comment is
 * posted by preview-comment.yml, which trusts only the PNGs and the manifest
 * after checking both (scripts/preview-comment.ts).
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { Resvg } from '@resvg/resvg-js'
import { KEY } from './lib/brands.ts'
import { checkSvg, darkSvg } from './lib/svg.ts'

const [base, outArg] = process.argv.slice(2)
if (!base) {
  console.error('Usage: node scripts/preview.ts <base-ref> [out-dir]')
  process.exit(2)
}
const root = join(import.meta.dirname, '..')
const out = outArg ?? join(root, 'preview')
mkdirSync(out, { recursive: true })

const changed = execFileSync(
  'git',
  ['diff', '--name-only', `${base}...HEAD`, '--', 'brands', 'icons', 'logos'],
  { cwd: root, encoding: 'utf8' }
)
  .split('\n')
  .filter(Boolean)
const keys = [...new Set(changed.map((p) => basename(p).replace(/\.(json|svg)$/, '')))]
  .filter((k) => KEY.test(k))
  .sort()

export const BACKGROUND = { light: '#FFFFFF', dark: '#111827' } as const
const items: { key: string; variant: 'icon' | 'logo'; light: string; dark: string }[] = []
const skipped: { key: string; variant: string; reason: string }[] = []
const removed: string[] = []

for (const key of keys) {
  if (!existsSync(join(root, 'brands', `${key}.json`))) {
    removed.push(key)
    continue
  }
  for (const variant of ['icon', 'logo'] as const) {
    const path = join(root, `${variant}s`, `${key}.svg`)
    if (!existsSync(path)) continue
    const svg = readFileSync(path, 'utf8')
    const { errors } = checkSvg(svg, key)
    if (errors.length) {
      skipped.push({ key, variant, reason: 'fails the SVG checks' })
      continue
    }
    const files = { light: `${key}-${variant}-light.png`, dark: `${key}-${variant}-dark.png` }
    for (const theme of ['light', 'dark'] as const) {
      const source = theme === 'dark' ? darkSvg(svg) : svg
      const png = new Resvg(source, {
        fitTo: { mode: 'height', value: variant === 'icon' ? 96 : 64 },
        background: BACKGROUND[theme],
        font: { loadSystemFonts: false }
      })
        .render()
        .asPng()
      writeFileSync(join(out, files[theme]), png)
    }
    items.push({ key, variant, ...files })
  }
}

writeFileSync(join(out, 'manifest.json'), `${JSON.stringify({ items, skipped, removed }, null, 2)}\n`)
console.log(`Rendered ${items.length} marks for ${keys.length} brands into ${out}`)
