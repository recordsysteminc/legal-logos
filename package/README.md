# Legal Logos

Logos of the software legal teams use: case management, phone and texting,
medical records, e-signature and more. Each brand comes as an SVG file, an SVG
string and a React component, with its name, category, website, color and a
link to its owner's brand guidelines. Free and open source, from
[Quilia](https://www.quilia.com/resources/legal-logos/).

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
29 brands.

| Icon | Logo | Name | Key | Category | Guidelines | Artwork |
| --- | --- | --- | --- | --- | --- | --- |
| <img src="icons/actionstep.svg" alt="Actionstep" height="32"> | <img src="logos/actionstep.svg" alt="Actionstep" height="32"> | Actionstep | `actionstep` | Case management | No public guidelines found; [contact Actionstep](https://www.actionstep.com/) | [redrawn](https://www.actionstep.com/wp-content/uploads/2024/05/Actionstep-logo-dark.svg) |
| <img src="icons/attorneyshare.svg" alt="AttorneyShare" height="32"> | <img src="logos/attorneyshare.svg" alt="AttorneyShare" height="32"> | AttorneyShare | `attorneyshare` | Other | No public guidelines found; [contact AttorneyShare](https://attorneyshare.com/) | [redrawn](https://attorneyshare.com/) |
| <img src="icons/casepacer.svg" alt="CasePacer" height="32"> | <img src="logos/casepacer.svg" alt="CasePacer" height="32"> | CasePacer | `casepacer` | Case management | No public guidelines found; [contact CasePacer](https://www.casepacer.com/) | [redrawn](https://casepacer.com/hubfs/Favicon.png) |
| <img src="icons/casepeer.svg" alt="CasePeer" height="32"> | <img src="logos/casepeer.svg" alt="CasePeer" height="32"> | CasePeer | `casepeer` | Case management | [Brand guidelines](https://www.8am.com/newsroom/) | [official](https://www.casepeer.com/) |
| <img src="icons/chirotouch.svg" alt="ChiroTouch" height="32"> | <img src="logos/chirotouch.svg" alt="ChiroTouch" height="32"> | ChiroTouch | `chirotouch` | Medical records & EHR | No public guidelines found; [contact ChiroTouch](https://www.chirotouch.com/) | [redrawn](https://www.chirotouch.com/) |
| <img src="icons/clarra.svg" alt="Clarra" height="32"> | <img src="logos/clarra.svg" alt="Clarra" height="32"> | Clarra | `clarra` | Case management | No public guidelines found; [contact Clarra](https://www.clarra.com/) | [redrawn](https://clarra.com/wp-content/themes/clarrav2/assets/img/logo.svg) |
| <img src="icons/clio.svg" alt="Clio" height="32"> | <img src="logos/clio.svg" alt="Clio" height="32"> | Clio | `clio` | Case management | [Brand guidelines](https://www.clio.com/about/brand-assets/clio-limited-brand-use-license/) | [official](https://www.clio.com/) |
| <img src="icons/cloudlex.svg" alt="CloudLex" height="32"> | <img src="logos/cloudlex.svg" alt="CloudLex" height="32"> | CloudLex | `cloudlex` | Case management | No public guidelines found; [contact CloudLex](https://www.cloudlex.com/) | [official](https://www.cloudlex.com/wp-content/uploads/2023/05/Group-1.svg) |
| <img src="icons/creorx.svg" alt="CreoRx" height="32"> | <img src="logos/creorx.svg" alt="CreoRx" height="32"> | CreoRx | `creorx` | Other | No public guidelines found; [contact CreoRx](https://www.creorx.com/) | [redrawn](https://www.creorx.com/) |
| <img src="icons/dibcase.svg" alt="Dibcase" height="32"> | <img src="logos/dibcase.svg" alt="Dibcase" height="32"> | Dibcase | `dibcase` | Case management | No public guidelines found; [contact Dibcase](https://www.dibcase.com/) | [official](https://www.dibcase.com/favicon.svg) |
| <img src="icons/docketwise.svg" alt="Docketwise" height="32"> | <img src="logos/docketwise.svg" alt="Docketwise" height="32"> | Docketwise | `docketwise` | Case management | [Brand guidelines](https://www.8am.com/newsroom/) | [redrawn](https://www.docketwise.com/) |
| <img src="icons/filevine.svg" alt="Filevine" height="32"> | <img src="logos/filevine.svg" alt="Filevine" height="32"> | Filevine | `filevine` | Case management | No public guidelines found; [contact Filevine](https://www.filevine.com/) | [official](https://www.filevine.com/media/images/brand/favicons/favicon.svg) |
| <img src="icons/foundation-ai.svg" alt="Foundation AI" height="32"> | <img src="logos/foundation-ai.svg" alt="Foundation AI" height="32"> | Foundation AI | `foundation-ai` | File storage | [Brand guidelines](https://foundationai.com/termsandconditions-FoundationAI.html) | [redrawn](https://foundationai.com/) |
| <img src="icons/jove.svg" alt="Jove" height="32"> | <img src="logos/jove.svg" alt="Jove" height="32"> | Jove | `jove` | Case management | No public guidelines found; [contact Jove](https://www.jovelegal.com/) | [official](https://www.jovelegal.com/) |
| <img src="icons/lawmatics.svg" alt="Lawmatics" height="32"> | <img src="logos/lawmatics.svg" alt="Lawmatics" height="32"> | Lawmatics | `lawmatics` | Case management | [Brand guidelines](https://www.lawmatics.com/terms-of-use) | [redrawn](https://www.lawmatics.com/) |
| <img src="icons/legalyze.svg" alt="Legalyze" height="32"> | <img src="logos/legalyze.svg" alt="Legalyze" height="32"> | Legalyze | `legalyze` | Other | No public guidelines found; [contact Legalyze](https://legalyze.ai/) | [official](https://legalyze.ai/) |
|  | <img src="logos/lexzur.svg" alt="Lexzur" height="32"> | Lexzur | `lexzur` | Case management | No public guidelines found; [contact Lexzur](https://www.lexzur.com/) | [official](https://www.lexzur.com/wp-content/uploads/2026/08/lexzur-dark-logo.svg) |
| <img src="icons/litify.svg" alt="Litify" height="32"> | <img src="logos/litify.svg" alt="Litify" height="32"> | Litify | `litify` | Case management | No public guidelines found; [contact Litify](https://www.litify.com/) | [redrawn](https://cdn.prod.website-files.com/69adc2a53c763eb9450db7ff/69adc2a53c763eb9450db854_LOGO.png) |
| <img src="icons/meruscase.svg" alt="MerusCase" height="32"> | <img src="logos/meruscase.svg" alt="MerusCase" height="32"> | MerusCase | `meruscase` | Case management | [Brand guidelines](https://branding.meruscase.com/) | [official](https://branding.meruscase.com/branding/images/logo-horizontal-lockup.svg) |
| <img src="icons/modmed.svg" alt="ModMed" height="32"> | <img src="logos/modmed.svg" alt="ModMed" height="32"> | ModMed | `modmed` | Medical records & EHR | [Brand guidelines](https://www.modmed.com/terms-of-use/) | [official](https://www.modmed.com/) |
| <img src="icons/mycase.svg" alt="MyCase" height="32"> | <img src="logos/mycase.svg" alt="MyCase" height="32"> | MyCase | `mycase` | Case management | [Brand guidelines](https://www.8am.com/newsroom/) | [official](https://www.mycase.com/) |
| <img src="icons/neos.svg" alt="Neos" height="32"> | <img src="logos/neos.svg" alt="Neos" height="32"> | Neos | `neos` | Case management | No public guidelines found; [contact Neos](https://www.assemblysoftware.com/neos) | [redrawn](https://www.assemblysoftware.com/neos) |
| <img src="icons/neostella.svg" alt="Neostella" height="32"> | <img src="logos/neostella.svg" alt="Neostella" height="32"> | Neostella | `neostella` | Case management | No public guidelines found; [contact Neostella](https://www.neostella.com/) | [official](https://neostella.com/wp-content/uploads/2025/10/neostella-logo.svg) |
| <img src="icons/practicepanther.svg" alt="PracticePanther" height="32"> | <img src="logos/practicepanther.svg" alt="PracticePanther" height="32"> | PracticePanther | `practicepanther` | Case management | [Brand guidelines](https://www.practicepanther.com/terms/) | [official](https://www.practicepanther.com/) |
| <img src="icons/primalaw.svg" alt="PrimaLaw" height="32"> | <img src="logos/primalaw.svg" alt="PrimaLaw" height="32"> | PrimaLaw | `primalaw` | Case management | No public guidelines found; [contact PrimaLaw](https://prima.law/) | [official](https://prima.law/) |
| <img src="icons/quilia.svg" alt="Quilia" height="32"> | <img src="logos/quilia.svg" alt="Quilia" height="32"> | Quilia | `quilia` | Other | [Brand guidelines](https://www.quilia.com/media-kit) | [official](https://www.quilia.com/) |
| <img src="icons/runsensible.svg" alt="RunSensible" height="32"> | <img src="logos/runsensible.svg" alt="RunSensible" height="32"> | RunSensible | `runsensible` | Case management | No public guidelines found; [contact RunSensible](https://www.runsensible.com/) | [official](https://www.runsensible.com/wp-content/uploads/2021/09/RunSensible-logo.svg) |
|  | <img src="logos/smartadvocate.svg" alt="SmartAdvocate" height="32"> | SmartAdvocate | `smartadvocate` | Case management | [Brand guidelines](https://www.smartadvocate.com/terms-of-service) | [redrawn](https://www.smartadvocate.com/) |
| <img src="icons/smokeball.svg" alt="Smokeball" height="32"> | <img src="logos/smokeball.svg" alt="Smokeball" height="32"> | Smokeball | `smokeball` | Case management | No public guidelines found; [contact Smokeball](https://www.smokeball.com/) | [official](https://www.smokeball.com/) |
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
