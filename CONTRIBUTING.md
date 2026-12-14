# Contributing

Legal Logos takes pull requests from brands and from anyone who uses them.
You only edit source files: no build, no install. The checks run on their
own, a bot posts a preview of your logo on light and dark, and a maintainer
reviews and merges. The new version reaches npm on its own after the merge.

## Add or update a brand

1. Add or replace the SVG:
   - `icons/<key>.svg` for the square mark (an app icon or symbol), and/or
   - `logos/<key>.svg` for the wordmark.
2. Add or update `brands/<key>.json`:

   ```json
   {
     "name": "Acme Case",
     "description": "Case management software for personal injury and mass tort law firms.",
     "aliases": [],
     "category": "case-management",
     "website": "https://www.acmecase.com/",
     "guidelines": "https://www.acmecase.com/brand",
     "hex": "#1A2B3C",
     "source": "https://www.acmecase.com/brand/acme-logo.svg",
     "status": "official"
   }
   ```

   - `<key>` is the file name: lowercase letters and digits, words joined by
     `-` or `_` (`acme`, `acme-case`).
   - `description`: one sentence, 60 to 160 characters, ending with a
     period: what the product is and who uses it. Facts from your own
     website only: no superlatives ("leading", "best", "#1"), prices or
     customer counts. Don't start with the brand name; the name is shown
     next to it.
   - `category`: `case-management`, `phone-texting`, `e-signature`,
     `medical-records`, `funding`, `scheduling`, `file-storage`,
     `automation`, `rideshare` or `other`.
   - `guidelines`: your brand or trademark guidelines, or `null` if there are
     none.
   - `hex`: your primary color as `#RRGGBB` in capitals, or `null`.
   - `source`: the official file the artwork comes from, on your own domain.
     A source on another domain gets a warning on the pull request.
   - `status`: `official` for your own file, `redrawn` for a faithful
     rebuild of it.
   - Every link starts with `https://`.
3. Open a pull request and link the official file in its description.

## SVG rules

The checks enforce these; the pull request shows exactly what to fix.

- A plain SVG: `xmlns="http://www.w3.org/2000/svg"` and a `viewBox` on the
  root. At most 100 KB.
- Shapes only: `svg`, `g`, `path`, `rect`, `circle`, `ellipse`, `line`,
  `polyline`, `polygon`, `defs`, `linearGradient`, `radialGradient`, `stop`,
  `clipPath`, `mask`, `use`, `symbol`, `title`, `desc`. Convert text to
  paths.
- Nothing that runs or loads: no `<script>`, `<foreignObject>`, `<image>`,
  `<style>`, `style="..."`, event handlers (`onload`, ...), `javascript:` or
  `data:` URLs, or links outside the file. `href` and `url(...)` may only
  point to `#ids` in the same file.
- Every `id` starts with the brand key: `acme-gradient`, not `gradient`, so
  two logos on one page don't clash.
- **Colors are attributes.** Every light-mode color is a plain `fill`,
  `stroke`, `stop-color` or `color` attribute, so the file looks right
  anywhere. A `class` may only switch a color in dark mode, and only a color
  an attribute already sets:
  `<g fill="#111111" class="dark:fill-white">`. (`forced-colors:` overrides
  are allowed too.)
- `currentColor` needs a `color` attribute on the element or an ancestor:
  `<svg color="#000000" class="dark:text-white" fill="currentColor">`.

Run the checks yourself if you like: `npm ci && npm run check`.

## Remove a brand

Brand owners decide. Either:

- open a pull request that deletes `brands/<key>.json` and the brand's SVGs,
  from an email address at the brand's domain. We honor it; or
- [open a takedown request](https://github.com/recordsysteminc/legal-logos/issues/new?template=takedown.yml),
  or email support@quilia.com.

See [TRADEMARKS.md](TRADEMARKS.md).

## Code

The scripts are TypeScript, run directly by Node 24: `scripts/check.ts` (the
pull request checks), `scripts/build.ts` (the npm package, into `package/`),
`scripts/preview.ts`, and `scripts/release.ts`. Tests: `npm test`.
