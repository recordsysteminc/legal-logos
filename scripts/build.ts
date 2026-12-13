/**
 * Builds the npm package into package/ (not committed):
 *
 *   node scripts/build.ts [version]
 *
 * package/ holds the SVG files, index.json, the README with the logo table,
 * and the JS modules in dist/ and src/. Contributors never need to run this:
 * CI runs it on every pull request, and the release workflow publishes it.
 */
import { join } from 'node:path'
import { loadBrands } from './lib/brands.ts'
import { buildPackage, writePackage } from './lib/package.ts'
import { printReport } from './lib/report.ts'

const root = join(import.meta.dirname, '..')
const version = process.argv[2] ?? '0.0.0'
const report = loadBrands(root)
printReport(report)
if (report.errors.length) process.exit(1)

const out = join(root, 'package')
writePackage(out, buildPackage(root, report.brands, version))
console.log(`Wrote package/ (${report.brands.length} brands, version ${version})`)

