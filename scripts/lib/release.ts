import type { IndexEntry } from './package.ts'

/** CalVer that is valid semver: the micro counts up within a month, from 0. */
export function nextVersion(previous: string | null, now: Date) {
  const month = `${now.getUTCFullYear()}.${now.getUTCMonth() + 1}`
  const match = previous?.match(/^(\d+\.\d+)\.(\d+)$/)
  return match && match[1] === month ? `${month}.${Number(match[2]) + 1}` : `${month}.0`
}

type Changes = { added: string[]; changed: string[]; removed: string[] }

/** Brands added, changed (metadata or SVG) or removed between two builds. */
export function changedKeys(before: Map<string, string>, after: Map<string, string>): Changes {
  const byKey = (files: Map<string, string>) => {
    const raw = files.get('index.json')
    const entries: IndexEntry[] = raw ? JSON.parse(raw) : []
    return new Map(
      entries.map((e) => [
        e.key,
        JSON.stringify([e, files.get(e.files.icon ?? ''), files.get(e.files.logo ?? '')])
      ])
    )
  }
  const old = byKey(before)
  const now = byKey(after)
  return {
    added: [...now.keys()].filter((k) => !old.has(k)),
    changed: [...now.keys()].filter((k) => old.has(k) && old.get(k) !== now.get(k)),
    removed: [...old.keys()].filter((k) => !now.has(k))
  }
}

export function changelogEntry(version: string, now: Date, changes: Changes, previous: string | null) {
  const list = (label: string, keys: string[]) =>
    keys.length ? [`- ${label}: ${keys.map((k) => `\`${k}\``).join(', ')}`] : []
  const lines = [
    ...list('Added', changes.added),
    ...list('Changed', changes.changed),
    ...list('Removed', changes.removed)
  ]
  if (!previous) lines.unshift('- First release')
  if (!lines.length) lines.push('- Package and documentation updates')
  return `## ${version} (${now.toISOString().slice(0, 10)})\n\n${lines.join('\n')}\n`
}
