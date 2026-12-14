import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { type Brand, CATEGORIES, compact } from './brands.ts'

export const PACKAGE_NAME = 'legal-logos'
export const REPO = 'recordsysteminc/legal-logos'

/** Where the README's generated logo table goes. */
export const LOGOS_START = '<!-- logos:start -->'
export const LOGOS_END = '<!-- logos:end -->'

export type IndexEntry = Omit<Brand, 'icon' | 'logo'> & {
  files: { icon: string | null; logo: string | null }
}

/**
 * Every file of the npm package, by path inside package/. Pure: the same
 * repo and version always give the same bytes.
 */
export function buildPackage(
  root: string,
  brands: Brand[],
  version: string
): Map<string, string> {
  const files = new Map<string, string>()
  const index: IndexEntry[] = brands.map(({ icon, logo, ...rest }) => ({
    ...rest,
    files: {
      icon: icon === null ? null : `icons/${rest.key}.svg`,
      logo: logo === null ? null : `logos/${rest.key}.svg`
    }
  }))
  for (const b of brands) {
    if (b.icon !== null) files.set(`icons/${b.key}.svg`, b.icon)
    if (b.logo !== null) files.set(`logos/${b.key}.svg`, b.logo)
  }
  files.set('index.json', `${JSON.stringify(index, null, 2)}\n`)
  for (const [path, content] of moduleFiles(brands, index)) files.set(path, content)
  files.set('package.json', packageJson(version))
  files.set('README.md', fillReadme(readFileSync(join(root, 'README.md'), 'utf8'), index))
  for (const name of ['LICENSE', 'TRADEMARKS.md']) {
    files.set(name, readFileSync(join(root, name), 'utf8'))
  }
  return new Map([...files].sort(([a], [b]) => (a < b ? -1 : 1)))
}

/** The repo README with its logo table filled in. */
export function fillReadme(readme: string, index: IndexEntry[]): string {
  const start = readme.indexOf(LOGOS_START)
  const end = readme.indexOf(LOGOS_END)
  if (start < 0 || end < start) {
    throw new Error(`README.md needs ${LOGOS_START} and ${LOGOS_END}`)
  }
  return `${readme.slice(0, start + LOGOS_START.length)}\n${logoTable(index)}\n${readme.slice(end)}`
}

/** One row per brand: marks, name, description, key, category, guidelines and source. */
export function logoTable(index: IndexEntry[]): string {
  const rows = index.map((e) => {
    const cell = (path: string | null) =>
      path ? `<img src="${path}" alt="${e.name}" height="32">` : ''
    const rules = e.guidelines
      ? `[Brand guidelines](${e.guidelines})`
      : `No public guidelines found; [contact ${e.name}](${e.website})`
    return `| ${cell(e.files.icon)} | ${cell(e.files.logo)} | ${e.name} | ${e.description} | \`${e.key}\` | ${CATEGORIES[e.category]} | ${rules} | [${e.status}](${e.source}) |`
  })
  return [
    `${index.length} brands.`,
    '',
    '| Icon | Logo | Name | Description | Key | Category | Guidelines | Artwork |',
    '| --- | --- | --- | --- | --- | --- | --- | --- |',
    ...rows
  ].join('\n')
}

function packageJson(version: string) {
  const types = (name: string) => ({
    import: { types: `./dist/${name}.d.mts`, default: `./dist/${name}.mjs` },
    require: { types: `./dist/${name}.d.cts`, default: `./dist/${name}.cjs` }
  })
  const pkg = {
    name: PACKAGE_NAME,
    version,
    description:
      'Logos of legal software: case management, phone, medical records and more, as SVG files, strings and React components.',
    keywords: ['legal', 'legal-tech', 'logos', 'icons', 'svg', 'brands'],
    homepage: 'https://www.quilia.com/resources/legal-logos/',
    repository: { type: 'git', url: `git+https://github.com/${REPO}.git` },
    bugs: { url: `https://github.com/${REPO}/issues` },
    license: 'MIT',
    author: 'Quilia (https://www.quilia.com)',
    sideEffects: false,
    main: './dist/index.cjs',
    module: './dist/index.mjs',
    types: './dist/index.d.cts',
    exports: {
      '.': types('index'),
      './react': types('react'),
      './index.json': './index.json',
      './icons/*': './icons/*',
      './logos/*': './logos/*',
      './package.json': './package.json'
    },
    peerDependencies: { react: '>=18' },
    peerDependenciesMeta: { react: { optional: true } }
  }
  return `${JSON.stringify(pkg, null, 2)}\n`
}

/** A brand key as a JS export name: `zoom_phone` → `zoomPhone`. */
export function camel(key: string) {
  return key.replace(/[-_]+([a-z0-9])/g, (_m, c: string) => c.toUpperCase())
}

/**
 * The npm modules: SVG strings per brand, the index, and React components
 * under `legal-logos/react`, as ESM, CommonJS, declarations and typed source.
 */
function moduleFiles(brands: Brand[], index: IndexEntry[]): [string, string][] {
  const ids = new Set<string>()
  const items = brands.map((brand, i) => {
    const id = camel(brand.key)
    if (ids.has(id) || RESERVED.has(id)) {
      throw new Error(`${brand.key}: export name ${id} is taken`)
    }
    ids.add(id)
    const { files: _files, ...rest } = index[i]
    const marks = compact(brand)
    const component = id[0].toUpperCase() + id.slice(1)
    return { id, component, data: { ...rest, ...marks }, marks }
  })
  const json = (value: unknown) => JSON.stringify(value)
  const dataLines = items.map((b) => `${b.id} = ${json(b.data)}`)
  const all = `{ ${items.map((b) => `${json(b.data.key)}: ${b.id}`).join(', ')} }`
  const indexLiteral = json(index)
  const aliasLiteral = json(
    Object.fromEntries(index.flatMap((e) => e.aliases.map((a) => [a, e.key])))
  )
  const getBody = `const key = ALIASES[name] ?? name
  return Object.hasOwn(brands, key) ? brands[key] : undefined`
  const reactLines = items.flatMap((b) => [
    ...(b.marks.icon ? [[`${b.component}Icon`, `${b.id}.icon`]] : []),
    ...(b.marks.logo ? [[`${b.component}Logo`, `${b.id}.logo`]] : [])
  ])
  const names = items.map((b) => b.id).join(', ')

  const esm = [
    HEADER,
    ...dataLines.map((l) => `export const ${l}`),
    `export const brands = ${all}`,
    `export const index = ${indexLiteral}`,
    `const ALIASES = ${aliasLiteral}`,
    `export function get(name) {\n  ${getBody}\n}`,
    ''
  ].join('\n')
  const cjs = [
    HEADER,
    "'use strict'",
    ...dataLines.map((l) => `const ${l}`),
    ...items.map((b) => `exports.${b.id} = ${b.id}`),
    `const brands = ${all}`,
    'exports.brands = brands',
    `exports.index = ${indexLiteral}`,
    `const ALIASES = ${aliasLiteral}`,
    `exports.get = function get(name) {\n  ${getBody}\n}`,
    ''
  ].join('\n')
  const dts = [
    HEADER,
    TYPES,
    ...items.map((b) => `export declare const ${b.id}: Brand`),
    'export declare const brands: Readonly<Record<string, Brand>>',
    'export declare const index: readonly IndexEntry[]',
    '/** A brand by key or alias. */',
    'export declare function get(name: string): Brand | undefined',
    ''
  ].join('\n')
  const ts = [
    HEADER,
    TYPES,
    ...items.map((b) => `export const ${b.id}: Brand = ${json(b.data)}`),
    `export const brands: Readonly<Record<string, Brand>> = ${all}`,
    `export const index: readonly IndexEntry[] = ${indexLiteral}`,
    `const ALIASES: Record<string, string> = ${aliasLiteral}`,
    `/** A brand by key or alias. */\nexport function get(name: string): Brand | undefined {\n  ${getBody}\n}`,
    ''
  ].join('\n')
  const reactEsm = [
    HEADER,
    "import { createElement } from 'react'",
    `import { ${names} } from './index.mjs'`,
    REACT_FACTORY,
    ...reactLines.map(([n, s]) => `export const ${n} = mark(${s}, '${n}')`),
    ''
  ].join('\n')
  const reactCjs = [
    HEADER,
    "'use strict'",
    "const { createElement } = require('react')",
    `const { ${names} } = require('./index.cjs')`,
    REACT_FACTORY,
    ...reactLines.map(([n, s]) => `exports.${n} = mark(${s}, '${n}')`),
    ''
  ].join('\n')
  const reactDts = [
    HEADER,
    "import type { ReactElement, SVGProps } from 'react'",
    '/** Props for every mark: any SVG attribute; `children` is ignored. */',
    'export type MarkProps = SVGProps<SVGSVGElement>',
    'export type Mark = (props: MarkProps) => ReactElement',
    ...reactLines.map(([n]) => `export declare const ${n}: Mark`),
    ''
  ].join('\n')
  const reactTs = [
    HEADER,
    "import { createElement, type ReactElement, type SVGProps } from 'react'",
    `import { ${names} } from './index'`,
    '/** Props for every mark: any SVG attribute; `children` is ignored. */',
    'export type MarkProps = SVGProps<SVGSVGElement>',
    'export type Mark = (props: MarkProps) => ReactElement',
    REACT_FACTORY_TS,
    ...reactLines.map(([n, s]) => `export const ${n}: Mark = mark(${s} ?? '', '${n}')`),
    ''
  ].join('\n')

  return [
    ['dist/index.mjs', esm],
    ['dist/index.cjs', cjs],
    ['dist/index.d.mts', dts],
    ['dist/index.d.cts', dts],
    ['dist/react.mjs', reactEsm],
    ['dist/react.cjs', reactCjs],
    ['dist/react.d.mts', reactDts],
    ['dist/react.d.cts', reactDts],
    ['src/index.ts', ts],
    ['src/react.ts', reactTs]
  ]
}

const HEADER =
  '// Generated by scripts/build.ts in recordsysteminc/legal-logos. Do not edit.'

/** Export names the modules use themselves. */
const RESERVED = new Set(['brands', 'index', 'get', 'mark'])

const TYPES = `export type Category = ${Object.keys(CATEGORIES)
  .map((c) => `'${c}'`)
  .join(' | ')}
export type Brand = {
  key: string
  /** How the brand writes its own name. */
  name: string
  /** One sentence: what the product is and who uses it. */
  description: string
  /** Other keys that resolve to this brand with \`get\`. */
  aliases: readonly string[]
  category: Category
  website: string
  /** The owner's brand guidelines: read them first. Null when none. */
  guidelines: string | null
  /** Primary brand color as \`#RRGGBB\`, or null. */
  hex: string | null
  /** The official file the artwork comes from. */
  source: string
  /** official: the owner's artwork; redrawn: rebuilt to match it. */
  status: 'official' | 'redrawn'
  /** The square mark as an SVG string, or null. */
  icon: string | null
  /** The wordmark as an SVG string, or null. */
  logo: string | null
}
export type IndexEntry = Omit<Brand, 'icon' | 'logo'> & {
  files: { icon: string | null; logo: string | null }
}`

/**
 * Plain JS shared by both React builds: an <svg> with the mark's own root
 * attributes, the caller's props over them (classes are merged, so a mark's
 * dark: class survives a caller's className), and the inner markup as is.
 */
const REACT_FACTORY = `function mark(svg, displayName) {
  const open = svg.indexOf('>')
  const attrs = {}
  for (const m of svg.slice(4, open).matchAll(/([\\w:-]+)="([^"]*)"/g)) {
    attrs[reactName(m[1])] = unescape(m[2])
  }
  const html = { __html: svg.slice(open + 1, svg.lastIndexOf('</svg>')) }
  const Mark = ({ children, className, ...props }) =>
    createElement('svg', {
      ...attrs,
      ...props,
      className: [attrs.className, className].filter(Boolean).join(' ') || undefined,
      dangerouslySetInnerHTML: html
    })
  Mark.displayName = displayName
  return Mark
}
function reactName(name) {
  if (name === 'class') return 'className'
  if (name.startsWith('aria-') || name.startsWith('data-')) return name
  return name.replace(/[-:]([a-z])/g, (_m, c) => c.toUpperCase())
}
function unescape(value) {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
}`

/** REACT_FACTORY with types, for src/react.ts. */
const REACT_FACTORY_TS = `function mark(svg: string, displayName: string): Mark {
  const open = svg.indexOf('>')
  const attrs: Record<string, string> = {}
  for (const m of svg.slice(4, open).matchAll(/([\\w:-]+)="([^"]*)"/g)) {
    attrs[reactName(m[1])] = unescape(m[2])
  }
  const html = { __html: svg.slice(open + 1, svg.lastIndexOf('</svg>')) }
  const Mark = ({ children: _children, className, ...props }: MarkProps): ReactElement =>
    createElement('svg', {
      ...attrs,
      ...props,
      className: [attrs.className, className].filter(Boolean).join(' ') || undefined,
      dangerouslySetInnerHTML: html
    })
  Mark.displayName = displayName
  return Mark
}
function reactName(name: string) {
  if (name === 'class') return 'className'
  if (name.startsWith('aria-') || name.startsWith('data-')) return name
  return name.replace(/[-:]([a-z])/g, (_m, c: string) => c.toUpperCase())
}
function unescape(value: string) {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
}`

/** Replaces `dir` with exactly these files. */
export function writePackage(dir: string, files: Map<string, string>) {
  rmSync(dir, { recursive: true, force: true })
  for (const [path, content] of files) {
    mkdirSync(dirname(join(dir, path)), { recursive: true })
    writeFileSync(join(dir, path), content)
  }
}
