# Legal Logos

Logos of the software legal teams use: case management, phone and texting,
medical records, e-signature and more. Each brand comes as an SVG file, an SVG
string and a React component, with its name, a one-line description, category,
website, color and a link to its owner's brand guidelines. Free and open
source, from [Quilia](https://www.quilia.com/resources/legal-logos/).

## Install

```sh
npm install legal-logos
```

## Use

SVG strings and brand data:

```js
import { filevine, get, index } from 'legal-logos'

filevine.icon // '<svg xmlns="http://www.w3.org/2000/svg" ...'
get('filevine')?.guidelines // by key or alias
index // every brand, as in index.json
```

React components (React is an optional peer dependency):

```jsx
import { FilevineIcon, FilevineLogo } from 'legal-logos/react'

<FilevineIcon height={32} aria-label="Filevine" />
```

Files: `icons/<key>.svg` is the square mark, `logos/<key>.svg` the wordmark,
and `index.json` lists them all. From a CDN:

```
https://cdn.jsdelivr.net/npm/legal-logos/icons/filevine.svg
```

Light-mode colors are plain SVG attributes, so every file looks right as an
`<img>`. A few marks also carry Tailwind `dark:` classes (for example
`dark:fill-white` on dark text) that switch them in dark mode when you inline
them; to use those, point Tailwind at the package
(`@source "../node_modules/legal-logos/dist";`).

## Use it and extend it

The marks are plain objects and components, so you can add your own next to
them:

```tsx
import * as logos from 'legal-logos/react'
import { MyBrandLogo } from './my-brand-logo'

export const brandLogos = { ...logos, MyBrandLogo }
```

```js
import { brands } from 'legal-logos'

export const allBrands = {
  ...brands,
  mybrand: { key: 'mybrand', name: 'My Brand', icon: '<svg ...>', logo: null }
}
```

If your mark is a legal brand that others could use too, send it back: see
[Contributing](CONTRIBUTING.md). It takes one pull request, and you don't
need to build anything.

## Logos

<!-- logos:start -->
Every logo, with a link to its owner's guidelines, is in the
[README of the latest release](../../blob/latest/package/README.md#logos)
and on [npm](https://www.npmjs.com/package/legal-logos). This table is filled
in at release; don't edit between these markers.
<!-- logos:end -->

## Hosted PNG, WebP and SVG

Quilia also serves every mark in any size:

```
https://www.quilia.com/api/brands
https://www.quilia.com/api/brands/filevine.png?variant=icon&size=256
https://www.quilia.com/api/brands/filevine.svg?variant=logo
```

## Contributing

Brands and anyone else can add or fix a logo with a pull request: edit the
SVG and `brands/<key>.json`, link the official file, and open the PR. Checks
run on their own and post a preview. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Trademarks

Before using a logo, read its owner's guidelines, linked for each brand in
the README and index.json.

All product names, logos and brands are trademarks of their respective
owners. Use them according to each owner's brand guidelines. Inclusion does
not imply endorsement by, or affiliation with, the owner or Quilia. Brand
owners can ask for removal: see [TRADEMARKS.md](TRADEMARKS.md).

## License

The code is [MIT](LICENSE). The logos belong to their owners; see
[Trademarks](#trademarks).
