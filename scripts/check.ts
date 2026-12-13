/**
 * Every check a pull request must pass, the same in CI and locally:
 *
 *   node scripts/check.ts
 *
 * Fails on a bad SVG, a class-only color, bad metadata, a hand-edited logo
 * table in README.md, or a build that is not deterministic. Warns (and
 * passes) when a brand's source is not on its own website's domain.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { loadBrands } from './lib/brands.ts'
import { buildPackage, LOGOS_END, LOGOS_START } from './lib/package.ts'
import { printReport } from './lib/report.ts'

const root = process.argv[2] ?? join(import.meta.dirname, '..')
const report = loadBrands(root)

const readme = readFileSync(join(root, 'README.md'), 'utf8')
const region = readme.slice(readme.indexOf(LOGOS_START) + LOGOS_START.length, readme.indexOf(LOGOS_END))
if (readme.indexOf(LOGOS_START) < 0 || readme.indexOf(LOGOS_END) < 0) {
  report.errors.push({ file: 'README.md', message: `keep the ${LOGOS_START} and ${LOGOS_END} markers` })
} else if (region.includes('|')) {
  report.errors.push({
    file: 'README.md',
    message: 'the logo table is generated at release; leave the part between the logos markers as it is on main'
  })
}

if (!report.errors.length) {
  const a = buildPackage(root, report.brands, '0.0.0-check')
  const b = buildPackage(root, loadBrands(root).brands, '0.0.0-check')
  const same = a.size === b.size && [...a].every(([path, content]) => b.get(path) === content)
  if (!same) report.errors.push({ file: 'scripts/lib/package.ts', message: 'two builds of the same repo differ' })
}

printReport(report)
console.log(
  `${report.brands.length} brands, ${report.errors.length} errors, ${report.warnings.length} warnings`
)
process.exit(report.errors.length ? 1 : 0)
