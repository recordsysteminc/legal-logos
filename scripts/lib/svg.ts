import { SaxesParser } from 'saxes'

/**
 * The rules every SVG in icons/ and logos/ follows. A logo is a picture,
 * never code: no scripts, no event handlers, no links out, no embedded
 * images or fonts, no stylesheets. Colors are plain attributes so the file
 * looks right anywhere; classes only switch colors in dark mode.
 */

export const MAX_BYTES = 100 * 1024

/** Elements a logo may use. Anything else fails, including <script>,
 * <foreignObject>, <image>, <style>, <text> and <a>. */
const ELEMENTS = new Set([
  'svg',
  'g',
  'path',
  'rect',
  'circle',
  'ellipse',
  'line',
  'polyline',
  'polygon',
  'defs',
  'linearGradient',
  'radialGradient',
  'stop',
  'clipPath',
  'mask',
  'use',
  'symbol',
  'title',
  'desc'
])

/** Attributes that hold a color. */
const PAINT_ATTRS = ['fill', 'stroke', 'stop-color', 'color'] as const
type Paint = (typeof PAINT_ATTRS)[number]

/** Class variants a mark may use: dark mode, and forced colors. */
const VARIANTS = new Set(['dark', 'forced-colors'])

export type SvgNode = {
  name: string
  attrs: Record<string, string>
  children: SvgNode[]
  text: string
}

export type Problems = { errors: string[]; warnings: string[] }

/** Parses an SVG; throws on anything that is not well-formed XML. */
export function parseSvg(source: string): SvgNode {
  const parser = new SaxesParser({ xmlns: false, position: true })
  const stack: SvgNode[] = []
  let root: SvgNode | null = null
  let failure: Error | null = null
  parser.on('error', (err) => {
    failure ??= err
  })
  parser.on('doctype', () => {
    failure ??= new Error('a <!DOCTYPE> is not allowed')
  })
  parser.on('processinginstruction', (pi) => {
    failure ??= new Error(`a <?${pi.target}?> instruction is not allowed`)
  })
  parser.on('cdata', () => {
    failure ??= new Error('CDATA is not allowed')
  })
  parser.on('opentag', (tag) => {
    const node: SvgNode = {
      name: tag.name,
      attrs: { ...(tag.attributes as Record<string, string>) },
      children: [],
      text: ''
    }
    if (stack.length) stack[stack.length - 1].children.push(node)
    else if (root) failure ??= new Error('more than one root element')
    else root = node
    stack.push(node)
  })
  parser.on('closetag', () => {
    stack.pop()
  })
  parser.on('text', (text) => {
    if (stack.length) stack[stack.length - 1].text += text
    else if (text.trim()) failure ??= new Error('text outside the <svg>')
  })
  parser.write(source).close()
  if (failure) throw failure
  if (!root) throw new Error('no root element')
  return root
}

/**
 * Every problem with one SVG file. `key` is the brand key: ids must start
 * with `<key>-` so two logos inlined on one page can't collide.
 */
export function checkSvg(source: string, key: string): Problems {
  const errors: string[] = []
  const warnings: string[] = []
  const bytes = Buffer.byteLength(source)
  if (bytes > MAX_BYTES) {
    errors.push(`${Math.ceil(bytes / 1024)} KB; the limit is ${MAX_BYTES / 1024} KB`)
  }
  if (/<!ENTITY/i.test(source)) errors.push('entities are not allowed')
  let root: SvgNode
  try {
    root = parseSvg(source)
  } catch (err) {
    errors.push(`not valid XML: ${(err as Error).message.split('\n')[0]}`)
    return { errors, warnings }
  }
  if (root.name !== 'svg') errors.push('the root element must be <svg>')
  if (root.attrs.xmlns !== 'http://www.w3.org/2000/svg') {
    errors.push('the <svg> needs xmlns="http://www.w3.org/2000/svg"')
  }
  if (!/^\s*-?[\d.]+(\s+|,)-?[\d.]+(\s+|,)[\d.]+(\s+|,)[\d.]+\s*$/.test(root.attrs.viewBox ?? '')) {
    errors.push('the <svg> needs a viewBox ("minX minY width height")')
  }
  const ids = new Set<string>()
  walk(root, [], (node, ancestors) => {
    const where = `<${node.name}>`
    if (!ELEMENTS.has(node.name)) {
      errors.push(`${where} is not allowed (allowed: ${[...ELEMENTS].join(', ')})`)
    }
    if (node.text.trim() && node.name !== 'title' && node.name !== 'desc') {
      errors.push(`${where} has text; draw letters as paths`)
    }
    for (const [name, value] of Object.entries(node.attrs)) {
      const lower = name.toLowerCase()
      if (lower.startsWith('on')) errors.push(`${where} has an event handler (${name})`)
      if (lower === 'style') errors.push(`${where} has a style attribute; use plain attributes`)
      if (/javascript:|vbscript:|data:/i.test(value)) {
        errors.push(`${where} ${name} has a script or data URL`)
      }
      if ((lower === 'href' || lower === 'xlink:href') && !value.startsWith('#')) {
        errors.push(`${where} ${name} links outside the file (${value})`)
      }
      for (const [, target] of value.matchAll(/url\(\s*['"]?([^'")]*)/g)) {
        if (!target.startsWith('#')) errors.push(`${where} ${name} points outside the file (${target})`)
      }
      if (/@import|@font-face/i.test(value)) errors.push(`${where} ${name} loads a font or stylesheet`)
    }
    if (node.attrs.id !== undefined) {
      const id = node.attrs.id
      if (!id.startsWith(`${key}-`)) errors.push(`${where} id "${id}" must start with "${key}-"`)
      if (ids.has(id)) errors.push(`${where} id "${id}" is used twice`)
      ids.add(id)
    }
    errors.push(...colorProblems(node, ancestors))
  })
  return { errors, warnings }
}

/**
 * The color rule. Light-mode colors are attributes (a file has no
 * stylesheet); a class may only override one in dark mode, and only a color
 * the element or an ancestor already sets. `currentColor` needs a `color`
 * attribute on the element or an ancestor, or the logo takes whatever text
 * color surrounds it.
 */
function colorProblems(node: SvgNode, ancestors: SvgNode[]): string[] {
  const problems: string[] = []
  const where = `<${node.name}>`
  const chain = [...ancestors, node]
  const set = (paint: Paint) => chain.some((n) => n.attrs[paint] !== undefined)
  for (const paint of PAINT_ATTRS) {
    const value = node.attrs[paint]
    if (value && /^currentcolor$/i.test(value.trim())) {
      const colored = chain.some((n) => n !== node && n.attrs.color !== undefined) ||
        (paint !== 'color' && node.attrs.color !== undefined)
      if (!colored) problems.push(`${where} ${paint}="currentColor" needs a color attribute on it or an ancestor`)
    }
  }
  for (const token of (node.attrs.class ?? '').split(/\s+/).filter(Boolean)) {
    const { variant, utility } = splitVariant(token)
    if (!variant || !variant.split(':').every((v) => VARIANTS.has(v))) {
      problems.push(`${where} class "${token}" is not a dark: override; set light colors as attributes`)
      continue
    }
    const paint = paintOf(utility)
    if (paint && !set(paint)) {
      problems.push(`${where} class "${token}" overrides ${paint}, but no ${paint} attribute sets the light color`)
    }
  }
  return problems
}

function walk(
  node: SvgNode,
  ancestors: SvgNode[],
  visit: (node: SvgNode, ancestors: SvgNode[]) => void
) {
  visit(node, ancestors)
  for (const child of node.children) walk(child, [...ancestors, node], visit)
}

/** `dark:[stop-color:#fff]` → `{ variant: 'dark', utility: '[stop-color:#fff]' }`. */
export function splitVariant(token: string) {
  let depth = 0
  let last = -1
  for (let i = 0; i < token.length; i++) {
    if (token[i] === '[') depth++
    else if (token[i] === ']') depth--
    else if (token[i] === ':' && depth === 0) last = i
  }
  return last < 0
    ? { variant: '', utility: token }
    : { variant: token.slice(0, last), utility: token.slice(last + 1) }
}

/** The paint a Tailwind utility sets, if any. */
export function paintOf(utility: string): Paint | null {
  const arbitrary = utility.match(/^\[([a-z-]+):/)
  if (arbitrary) {
    const property = arbitrary[1]
    return (PAINT_ATTRS as readonly string[]).includes(property)
      ? (property as Paint)
      : null
  }
  if (/^fill-/.test(utility)) return 'fill'
  if (/^stroke-/.test(utility) && !/^stroke-(\d|\[\d)/.test(utility)) return 'stroke'
  if (/^text-/.test(utility) && !/^text-(xs|sm|base|lg|\d?xl)$/.test(utility)) return 'color'
  return null
}

/**
 * The SVG as it looks in dark mode, for previews: each `dark:` color class
 * becomes the attribute it overrides, and the root takes white text color
 * (what `currentColor` resolves to on a dark page) unless it sets its own.
 */
export function darkSvg(source: string): string {
  const root = parseSvg(source)
  root.attrs.color ??= '#FFFFFF'
  walk(root, [], (node) => {
    for (const token of (node.attrs.class ?? '').split(/\s+/)) {
      const { variant, utility } = splitVariant(token)
      if (variant !== 'dark') continue
      const paint = paintOf(utility)
      const value = paint && colorOf(utility)
      if (paint && value) node.attrs[paint] = value
    }
  })
  return serialize(root)
}

/** The color a utility names: white, black, current, or an arbitrary value. */
function colorOf(utility: string): string | null {
  const arbitrary = utility.match(/^\[[a-z-]+:(.+)\]$/) ?? utility.match(/^[a-z]+-\[(.+)\]$/)
  if (arbitrary) return arbitrary[1]
  const name = utility.replace(/^(fill|stroke|text)-/, '')
  return { white: '#FFFFFF', black: '#000000', current: 'currentColor', transparent: 'none' }[name] ?? null
}

/** Writes a parsed SVG back out, compactly. */
export function serialize(node: SvgNode): string {
  const attrs = Object.entries(node.attrs)
    .map(([k, v]) => ` ${k}="${escape(v)}"`)
    .join('')
  const inner = node.children.map(serialize).join('') + escape(node.text.trim() && node.text)
  return inner ? `<${node.name}${attrs}>${inner}</${node.name}>` : `<${node.name}${attrs}/>`
}

/** The SVG with whitespace between tags removed, for the npm strings. */
export function minify(source: string): string {
  return serialize(parseSvg(source))
}

function escape(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}
