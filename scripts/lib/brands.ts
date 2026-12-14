import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { getDomain } from 'tldts'
import { z } from 'zod'
import { checkSvg, minify } from './svg.ts'

/** Categories, in README order, with their labels. */
export const CATEGORIES = {
  'case-management': 'Case management',
  'phone-texting': 'Phone & texting',
  'e-signature': 'E-signature',
  'medical-records': 'Medical records & EHR',
  funding: 'Funding',
  scheduling: 'Scheduling',
  'file-storage': 'File storage',
  automation: 'Automation',
  rideshare: 'Rideshare',
  other: 'Other'
} as const

export type Category = keyof typeof CATEGORIES

/** A brand key: lowercase letters and digits, words joined by - or _. */
export const KEY = /^[a-z][a-z0-9]*(?:[-_][a-z0-9]+)*$/

const https = z
  .string()
  .url()
  .refine((u) => u.startsWith('https://'), 'must start with https://')

/** brands/<key>.json. Every field is required; null where allowed. */
export const BrandFile = z
  .object({
    /** How the brand writes its own name. */
    name: z.string().trim().min(1),
    /** One sentence: what the product is and who uses it. */
    description: z
      .string()
      .trim()
      .min(60, 'description: use 60 to 160 characters')
      .max(160, 'description: use 60 to 160 characters')
      .regex(/^[^\r\n]*$/, 'description: keep it on one line')
      .regex(/\.$/, 'description: end the sentence with a period'),
    /** Other keys that resolve to this brand. */
    aliases: z.array(z.string().regex(KEY, 'aliases use the key format')),
    category: z.enum(Object.keys(CATEGORIES) as [Category, ...Category[]]),
    /** The brand's own website. */
    website: https,
    /** The owner's brand or trademark guidelines, or null when none exist. */
    guidelines: https.nullable(),
    /** The primary brand color as #RRGGBB, or null. */
    hex: z
      .string()
      .regex(/^#[0-9A-F]{6}$/, 'use #RRGGBB in capitals')
      .nullable(),
    /** Where the artwork comes from: the official file, on the brand's own domain. */
    source: https,
    /** official: the owner's own artwork. redrawn: rebuilt to match it. */
    status: z.enum(['official', 'redrawn'])
  })
  .strict()

export type BrandFile = z.infer<typeof BrandFile>

export type Brand = BrandFile & {
  key: string
  /** Each mark as written in the repo, or null. */
  icon: string | null
  logo: string | null
}

export type Report = {
  brands: Brand[]
  errors: { file: string; message: string }[]
  warnings: { file: string; message: string }[]
}

/** Reads and checks every brand in the repo. Sorted by key. */
export function loadBrands(root: string): Report {
  const report: Report = { brands: [], errors: [], warnings: [] }
  const error = (file: string, message: string) => report.errors.push({ file, message })
  const warn = (file: string, message: string) => report.warnings.push({ file, message })

  const list = (dir: string, ext: string) =>
    existsSync(join(root, dir))
      ? readdirSync(join(root, dir)).filter((f) => !f.startsWith('.')).map((f) => {
          if (!f.endsWith(ext)) error(`${dir}/${f}`, `only ${ext} files belong in ${dir}/`)
          return f.slice(0, -ext.length)
        })
      : []
  const keys = list('brands', '.json').sort()
  const icons = new Set(list('icons', '.svg'))
  const logos = new Set(list('logos', '.svg'))
  for (const [dir, set] of [['icons', icons], ['logos', logos]] as const) {
    for (const key of set) {
      if (!keys.includes(key)) error(`${dir}/${key}.svg`, `no brands/${key}.json for this file`)
    }
  }

  const aliasOwner = new Map<string, string>()
  for (const key of keys) {
    const file = `brands/${key}.json`
    if (!KEY.test(key)) {
      error(file, 'the file name is the key: lowercase letters and digits, words joined by - or _')
      continue
    }
    let data: unknown
    try {
      data = JSON.parse(readFileSync(join(root, file), 'utf8'))
    } catch (err) {
      error(file, `not valid JSON: ${(err as Error).message}`)
      continue
    }
    const parsed = BrandFile.safeParse(data)
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        error(file, `${issue.path.join('.') || '(file)'}: ${issue.message}`)
      }
      continue
    }
    const meta = parsed.data
    for (const alias of meta.aliases) {
      const owner = aliasOwner.get(alias)
      if (alias === key) error(file, `alias "${alias}" is the key itself`)
      else if (owner) error(file, `alias "${alias}" also belongs to ${owner}`)
      else aliasOwner.set(alias, key)
    }
    const sourceDomain = getDomain(meta.source)
    const siteDomain = getDomain(meta.website)
    if (sourceDomain !== siteDomain) {
      warn(
        file,
        `source is on ${sourceDomain}, not the brand's own ${siteDomain}: check that the file is official`
      )
    }
    const read = (dir: string, set: Set<string>) => {
      if (!set.has(key)) return null
      const path = `${dir}/${key}.svg`
      const svg = readFileSync(join(root, path), 'utf8')
      const { errors, warnings } = checkSvg(svg, key)
      for (const m of errors) error(path, m)
      for (const m of warnings) warn(path, m)
      return errors.length ? null : svg
    }
    const icon = read('icons', icons)
    const logo = read('logos', logos)
    if (!icons.has(key) && !logos.has(key)) {
      error(file, `add icons/${key}.svg, logos/${key}.svg or both`)
    }
    report.brands.push({ key, ...meta, icon, logo })
  }
  for (const [alias, owner] of aliasOwner) {
    if (keys.includes(alias)) error(`brands/${owner}.json`, `alias "${alias}" is another brand's key`)
  }
  return report
}

/** The marks as compact strings, as the npm package carries them. */
export function compact(brand: Brand) {
  return {
    icon: brand.icon === null ? null : minify(brand.icon),
    logo: brand.logo === null ? null : minify(brand.logo)
  }
}
