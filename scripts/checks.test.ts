import assert from 'node:assert/strict'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, it } from 'node:test'
import { loadBrands } from './lib/brands.ts'
import { buildPackage } from './lib/package.ts'
import { changedKeys, changelogEntry, nextVersion } from './lib/release.ts'
import { checkSvg, darkSvg } from './lib/svg.ts'
import { comment, validPngs } from './preview-comment.ts'

const ROOT = join(import.meta.dirname, '..')

/** A copy of the repo's docs plus the given brands, in a temp dir. */
function repo(brands: Record<string, { json?: object; icon?: string; logo?: string }>) {
  const dir = mkdtempSync(join(tmpdir(), 'legal-logos-'))
  for (const f of ['README.md', 'LICENSE', 'TRADEMARKS.md']) cpSync(join(ROOT, f), join(dir, f))
  for (const d of ['brands', 'icons', 'logos']) mkdirSync(join(dir, d))
  for (const [key, b] of Object.entries(brands)) {
    if (b.json) writeFileSync(join(dir, 'brands', `${key}.json`), JSON.stringify(b.json))
    if (b.icon) writeFileSync(join(dir, 'icons', `${key}.svg`), b.icon)
    if (b.logo) writeFileSync(join(dir, 'logos', `${key}.svg`), b.logo)
  }
  return dir
}

const META = {
  name: 'Acme Case',
  description: 'Case management software for personal injury and mass tort law firms.',
  aliases: ['acme_case'],
  category: 'case-management',
  website: 'https://www.acmecase.example.com/',
  guidelines: null,
  hex: '#1A2B3C',
  source: 'https://cdn.acmecase.example.com/brand/acme-logo.svg',
  status: 'official'
}

const ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <defs>
    <linearGradient id="acme-icon-a"><stop offset="0" stop-color="#1A2B3C"/></linearGradient>
  </defs>
  <rect width="32" height="32" rx="6" fill="url(#acme-icon-a)"/>
  <path d="M8 8h16v16H8z" fill="#FFFFFF"/>
</svg>
`
const LOGO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 32">
  <path d="M0 0h32v32H0z" fill="#1A2B3C"/>
  <g fill="#111111" class="dark:fill-white">
    <path d="M40 8h80v16H40z"/>
  </g>
</svg>
`

const errorsOf = (svg: string) => checkSvg(svg, 'acme').errors

describe('a pull request adding a brand', () => {
  it('passes when the brand is valid', () => {
    const report = loadBrands(repo({ acme: { json: META, icon: ICON, logo: LOGO } }))
    assert.deepEqual(report.errors, [])
    assert.deepEqual(report.warnings, [])
    assert.equal(report.brands.length, 1)
  })

  it('fails on a script in the SVG', () => {
    const svg = ICON.replace('</svg>', '<script>alert(1)</script></svg>')
    const report = loadBrands(repo({ acme: { json: META, icon: svg } }))
    assert.ok(report.errors.some((e) => e.file === 'icons/acme.svg' && /<script> is not allowed/.test(e.message)))
  })

  it('fails on a color set only by a class', () => {
    const svg = LOGO.replace('<g fill="#111111" class="dark:fill-white">', '<g class="fill-black dark:fill-white">')
    const report = loadBrands(repo({ acme: { json: META, logo: svg } }))
    const messages = report.errors.map((e) => e.message)
    assert.ok(messages.some((m) => /class "fill-black" is not a dark: override/.test(m)), messages.join('\n'))
    assert.ok(messages.some((m) => /class "dark:fill-white" overrides fill, but no fill attribute/.test(m)))
  })

  it('warns, and passes, when the source is not on the brand domain', () => {
    const json = { ...META, source: 'https://cdn.example-host.net/acme.png' }
    const report = loadBrands(repo({ acme: { json, icon: ICON } }))
    assert.deepEqual(report.errors, [])
    assert.equal(report.warnings.length, 1)
    assert.match(report.warnings[0].message, /source is on example-host\.net, not the brand's own example\.com/)
  })
})

describe('SVG safety', () => {
  const cases: [string, string, RegExp][] = [
    ['an event handler', ICON.replace('<rect ', '<rect onload="x()" '), /event handler/],
    ['foreignObject', ICON.replace('</svg>', '<foreignObject/></svg>'), /<foreignObject> is not allowed/],
    ['an embedded image', ICON.replace('</svg>', '<image href="data:image/png;base64,AA"/></svg>'), /<image> is not allowed/],
    ['a style block', ICON.replace('</svg>', '<style>path{fill:red}</style></svg>'), /<style> is not allowed/],
    ['a style attribute', ICON.replace('<rect ', '<rect style="fill:red" '), /style attribute/],
    ['a javascript: link', ICON.replace('<rect ', '<use href="javascript:alert(1)"/><rect '), /script or data URL/],
    ['an external href', ICON.replace('<rect ', '<use xlink:href="https://evil.example/x.svg#a"/><rect '), /links outside the file/],
    ['an external url()', ICON.replace('url(#acme-icon-a)', 'url(https://evil.example/a)'), /points outside the file/],
    ['text drawn with a font', ICON.replace('</svg>', '<text>Acme</text></svg>'), /<text> is not allowed/],
    ['a DOCTYPE', `<!DOCTYPE svg>${ICON}`, /DOCTYPE/],
    ['an entity', `<!DOCTYPE svg [<!ENTITY x "y">]>${ICON}`, /entities are not allowed/],
    ['no viewBox', ICON.replace(' viewBox="0 0 32 32"', ''), /needs a viewBox/],
    ['no xmlns', ICON.replace(' xmlns="http://www.w3.org/2000/svg"', ''), /needs xmlns/],
    ['an id without the brand key', ICON.replace(/acme-icon-a/g, 'a'), /must start with "acme-"/],
    ['currentColor without a color', ICON.replace('fill="#FFFFFF"', 'fill="currentColor"'), /needs a color attribute/],
    ['broken XML', ICON.replace('</svg>', ''), /not valid XML/],
    ['a file over the size cap', ICON.replace('M8 8h16v16H8z', `M8 8${'h1'.repeat(60000)}z`), /the limit is 100 KB/]
  ]
  for (const [name, svg, pattern] of cases) {
    it(`fails on ${name}`, () => {
      const errors = errorsOf(svg)
      assert.ok(errors.some((e) => pattern.test(e)), errors.join('\n') || '(no errors)')
    })
  }

  it('allows currentColor under a color attribute, with a dark: text override', () => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" color="#000000" class="dark:text-white" fill="currentColor"><path d="M0 0h10v10z"/></svg>`
    assert.deepEqual(errorsOf(svg), [])
  })

  it('renders dark mode by applying the dark: classes', () => {
    const dark = darkSvg(LOGO)
    assert.match(dark, /<g fill="#FFFFFF" class="dark:fill-white">/)
    assert.match(dark, /^<svg[^>]* color="#FFFFFF"/)
  })
})

describe('metadata', () => {
  const failing: [string, object, RegExp][] = [
    ['an unknown category', { ...META, category: 'gadgets' }, /category/],
    ['an http website', { ...META, website: 'http://acme.example.com/' }, /website: must start with https/],
    ['an http guidelines link', { ...META, guidelines: 'http://acme.example.com/brand' }, /guidelines: must start with https/],
    ['a missing source', (({ source: _s, ...rest }) => rest)(META), /source/],
    ['an unknown status', { ...META, status: 'simplified' }, /status/],
    ['a lowercase hex', { ...META, hex: '#1a2b3c' }, /hex: use #RRGGBB/],
    ['an extra field', { ...META, logoUrl: 'https://x' }, /logoUrl|Unrecognized/],
    ['guidelines left out', (({ guidelines: _g, ...rest }) => rest)(META), /guidelines/],
    ['a missing description', (({ description: _d, ...rest }) => rest)(META), /description/],
    ['a description that is too short', { ...META, description: 'Case software.' }, /description: use 60 to 160 characters/],
    ['a description that is too long', { ...META, description: `${'Case management software for law firms, '.repeat(4)}and more.` }, /description: use 60 to 160 characters/],
    ['a description with no period', { ...META, description: 'Case management software for personal injury and mass tort law firms' }, /description: end the sentence with a period/],
    ['a description on two lines', { ...META, description: 'Case management software for personal injury\nand mass tort law firms.' }, /description: keep it on one line/]
  ]
  for (const [name, json, pattern] of failing) {
    it(`fails on ${name}`, () => {
      const report = loadBrands(repo({ acme: { json, icon: ICON } }))
      assert.ok(report.errors.some((e) => pattern.test(e.message)), JSON.stringify(report.errors))
    })
  }

  it('fails on a key that is not a valid file name', () => {
    const report = loadBrands(repo({ Acme: { json: META, icon: ICON.replace(/acme-/g, 'Acme-') } }))
    assert.ok(report.errors.some((e) => /the file name is the key/.test(e.message)))
  })

  it('fails on an SVG without a brands/<key>.json', () => {
    const report = loadBrands(repo({ acme: { icon: ICON } }))
    assert.ok(report.errors.some((e) => e.file === 'icons/acme.svg' && /no brands\/acme\.json/.test(e.message)))
  })

  it('fails on a brand without any SVG', () => {
    const report = loadBrands(repo({ acme: { json: META } }))
    assert.ok(report.errors.some((e) => /add icons\/acme\.svg/.test(e.message)))
  })

  it('fails on an alias two brands share', () => {
    const report = loadBrands(
      repo({
        acme: { json: META, icon: ICON },
        other: { json: { ...META, aliases: ['acme_case'] }, icon: ICON.replace(/acme-/g, 'other-') }
      })
    )
    assert.ok(report.errors.some((e) => /also belongs to acme/.test(e.message)))
  })
})

describe('the build', () => {
  const dir = repo({ acme: { json: META, icon: ICON, logo: LOGO } })
  const brands = loadBrands(dir).brands

  it('is deterministic', () => {
    const a = buildPackage(dir, brands, '2026.12.0')
    const b = buildPackage(dir, loadBrands(dir).brands, '2026.12.0')
    assert.deepEqual([...a], [...b])
  })

  it('fills the README logo table with the guidelines link', () => {
    const readme = buildPackage(dir, brands, '2026.12.0').get('README.md') ?? ''
    assert.match(readme, /\| <img src="icons\/acme\.svg"[^|]*\| <img src="logos\/acme\.svg"[^|]*\| Acme Case \| Case management software for personal injury and mass tort law firms\. \| `acme` \| Case management \| No public guidelines found; \[contact Acme Case\]\(https:\/\/www\.acmecase\.example\.com\/\) \|/)
    assert.doesNotMatch(readme, /This table is filled/)
  })

  it('ships React components that keep their dark: class next to a caller className', async () => {
    const files = buildPackage(dir, brands, '2026.12.0')
    const react = files.get('dist/react.mjs') ?? ''
    const index = files.get('dist/index.mjs') ?? ''
    const out = mkdtempSync(join(tmpdir(), 'legal-logos-dist-'))
    writeFileSync(join(out, 'index.mjs'), index)
    // A stand-in for React: createElement returns its arguments.
    writeFileSync(join(out, 'react.mjs'), react.replace("from 'react'", "from './fake-react.mjs'"))
    writeFileSync(join(out, 'fake-react.mjs'), 'export const createElement = (type, props) => ({ type, props })\n')
    const { AcmeLogo, AcmeIcon } = await import(join(out, 'react.mjs'))
    const el = AcmeLogo({ className: 'h-8', height: 32 })
    assert.equal(el.type, 'svg')
    assert.equal(el.props.viewBox, '0 0 120 32')
    assert.equal(el.props.height, 32)
    assert.equal(el.props.className, 'h-8')
    assert.match(el.props.dangerouslySetInnerHTML.__html, /class="dark:fill-white"/)
    assert.equal(AcmeIcon({}).props.className, undefined)
    assert.match(readFileSync(join(out, 'index.mjs'), 'utf8'), /export function get\(name\)/)
  })
})

describe('releases', () => {
  it('counts CalVer up within a month and restarts in a new one', () => {
    assert.equal(nextVersion(null, new Date('2026-12-13T00:00:00Z')), '2026.12.0')
    assert.equal(nextVersion('2026.12.0', new Date('2026-12-20T00:00:00Z')), '2026.12.1')
    assert.equal(nextVersion('2026.12.4', new Date('2027-01-02T00:00:00Z')), '2027.1.0')
  })

  it('lists added, changed and removed brands', () => {
    const index = (keys: string[]) =>
      JSON.stringify(keys.map((key) => ({ key, files: { icon: `icons/${key}.svg`, logo: null } })))
    const before = new Map([['index.json', index(['a', 'b', 'c'])], ['icons/a.svg', '1'], ['icons/b.svg', '2'], ['icons/c.svg', '3']])
    const after = new Map([['index.json', index(['a', 'b', 'd'])], ['icons/a.svg', '1'], ['icons/b.svg', 'changed'], ['icons/d.svg', '4']])
    const changes = changedKeys(before, after)
    assert.deepEqual(changes, { added: ['d'], changed: ['b'], removed: ['c'] })
    assert.equal(
      changelogEntry('2026.12.1', new Date('2026-12-13T00:00:00Z'), changes, '2026.12.0'),
      '## 2026.12.1 (2026-12-13)\n\n- Added: `d`\n- Changed: `b`\n- Removed: `c`\n'
    )
  })
})

describe('the preview comment', () => {
  it('uses only PNGs named like previews, and only clean manifest keys', () => {
    const dir = mkdtempSync(join(tmpdir(), 'legal-logos-preview-'))
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0])
    writeFileSync(join(dir, 'acme-logo-light.png'), png)
    writeFileSync(join(dir, 'acme-logo-dark.png'), png)
    writeFileSync(join(dir, 'evil-icon-light.png'), '<script>')
    writeFileSync(join(dir, 'evil-icon-dark.png'), png)
    writeFileSync(
      join(dir, 'manifest.json'),
      JSON.stringify({
        items: [
          { key: 'acme', variant: 'logo' },
          { key: 'evil', variant: 'icon' },
          { key: '<img src=x onerror=alert(1)>', variant: 'logo' }
        ],
        skipped: [{ key: 'bad key!' }],
        removed: ['gone', '](javascript:x)']
      })
    )
    assert.deepEqual(validPngs(dir), ['acme-logo-dark.png', 'acme-logo-light.png', 'evil-icon-dark.png'])
    const md = comment(dir, 'https://github.com/o/r/raw/previews/pr-1/abc')
    assert.match(md, /\| `acme` \| logo \| <img src="https:\/\/github\.com\/o\/r\/raw\/previews\/pr-1\/abc\/acme-logo-light\.png"/)
    assert.doesNotMatch(md, /evil|onerror|javascript|bad key/)
    assert.match(md, /Removed: `gone`/)
  })
})

describe('this repository', () => {
  it('passes every check', () => {
    const report = loadBrands(ROOT)
    assert.deepEqual(report.errors, [])
  })
})
