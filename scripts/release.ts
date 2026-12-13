/**
 * Prepares a release in package/, run by release.yml on every push to main
 * (and by hand for the first release; see SETUP.md):
 *
 *   node scripts/release.ts
 *
 * Compares the build with the last release tag. When nothing a user gets
 * changed, it says so (changed=false) and writes nothing. Otherwise it picks
 * the next CalVer version (YYYY.M.MICRO), builds package/ with it, and adds a
 * CHANGELOG entry listing the added, changed and removed brands.
 */
import { appendFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { loadBrands } from './lib/brands.ts'
import { buildPackage, writePackage } from './lib/package.ts'
import { printReport } from './lib/report.ts'
import { changedKeys, changelogEntry, nextVersion } from './lib/release.ts'

const root = join(import.meta.dirname, '..')
const git = (...args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8' })

const report = loadBrands(root)
printReport(report)
if (report.errors.length) process.exit(1)

const previous = git('tag', '--list', 'v*', '--sort=-v:refname').split('\n')[0]?.slice(1) || null
const before = previous ? releasedFiles(`v${previous}`) : new Map<string, string>()
if (previous) {
  const again = buildPackage(root, report.brands, previous)
  const same =
    again.size === before.size - (before.has('CHANGELOG.md') ? 1 : 0) &&
    [...again].every(([path, content]) => before.get(path) === content)
  if (same) {
    output({ changed: 'false', version: previous })
    console.log(`No change since ${previous}.`)
    process.exit(0)
  }
}

const now = new Date()
const version = nextVersion(previous, now)
const files = buildPackage(root, report.brands, version)
const entry = changelogEntry(version, now, changedKeys(before, files), previous)
const head = '# Changelog\n'
const changelog = (before.get('CHANGELOG.md') ?? head).replace(head, `${head}\n${entry}`)
files.set('CHANGELOG.md', changelog)
writePackage(join(root, 'package'), files)
writeFileSync(join(root, 'release-notes.md'), entry.split('\n').slice(2).join('\n'))
output({ changed: 'true', version })
console.log(`package/ is ${version}.`)

/** The package as released at a tag: its package/ directory. */
function releasedFiles(tag: string) {
  const files = new Map<string, string>()
  const paths = git('ls-tree', '-r', '--name-only', tag, 'package/').split('\n').filter(Boolean)
  for (const path of paths) files.set(path.slice('package/'.length), git('show', `${tag}:${path}`))
  return files
}

/** Step outputs for GitHub Actions; printed too when run by hand. */
function output(values: Record<string, string>) {
  const lines = Object.entries(values).map(([k, v]) => `${k}=${v}`)
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${lines.join('\n')}\n`)
  console.log(lines.join('\n'))
}
