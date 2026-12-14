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
27 brands.

| Icon | Logo | Name | Description | Key | Category | Guidelines | Artwork |
| --- | --- | --- | --- | --- | --- | --- | --- |
| <img src="icons/actionstep.svg" alt="Actionstep" height="32"> | <img src="logos/actionstep.svg" alt="Actionstep" height="32"> | Actionstep | Legal practice management software for law firms, covering matters, workflows and the client experience. | `actionstep` | Case management | No public guidelines found; [contact Actionstep](https://www.actionstep.com/) | [redrawn](https://www.actionstep.com/wp-content/uploads/2024/05/Actionstep-logo-dark.svg) |
| <img src="icons/attorneyshare.svg" alt="AttorneyShare" height="32"> | <img src="logos/attorneyshare.svg" alt="AttorneyShare" height="32"> | AttorneyShare | Case referral network and marketplace where law firms send out cases and take in new ones. | `attorneyshare` | Other | No public guidelines found; [contact AttorneyShare](https://attorneyshare.com/) | [redrawn](https://attorneyshare.com/) |
| <img src="icons/casepacer.svg" alt="CasePacer" height="32"> | <img src="logos/casepacer.svg" alt="CasePacer" height="32"> | CasePacer | Case management software for plaintiff law firms handling personal injury and mass tort cases. | `casepacer` | Case management | No public guidelines found; [contact CasePacer](https://www.casepacer.com/) | [redrawn](https://casepacer.com/hubfs/Favicon.png) |
| <img src="icons/casepeer.svg" alt="CasePeer" height="32"> | <img src="logos/casepeer.svg" alt="CasePeer" height="32"> | CasePeer | Practice management software for personal injury law firms, covering case management, CRM and client intake. | `casepeer` | Case management | [Brand guidelines](https://www.8am.com/newsroom/) | [official](https://www.casepeer.com/) |
| <img src="icons/clarra.svg" alt="Clarra" height="32"> | <img src="logos/clarra.svg" alt="Clarra" height="32"> | Clarra | Cloud-based case management software for litigation and legal operations at law firms, insurers and enterprises. | `clarra` | Case management | No public guidelines found; [contact Clarra](https://www.clarra.com/) | [redrawn](https://clarra.com/wp-content/themes/clarrav2/assets/img/logo.svg) |
| <img src="icons/clio.svg" alt="Clio" height="32"> | <img src="logos/clio.svg" alt="Clio" height="32"> | Clio | Cloud legal software that runs the business and practice of law for solo firms, large firms and in-house teams. | `clio` | Case management | [Brand guidelines](https://www.clio.com/about/brand-assets/clio-limited-brand-use-license/) | [official](https://www.clio.com/) |
| <img src="icons/cloudlex.svg" alt="CloudLex" height="32"> | <img src="logos/cloudlex.svg" alt="CloudLex" height="32"> | CloudLex | Case management software for personal injury law firms, covering intake, case work and client communication. | `cloudlex` | Case management | No public guidelines found; [contact CloudLex](https://www.cloudlex.com/) | [official](https://www.cloudlex.com/wp-content/uploads/2023/05/Group-1.svg) |
| <img src="icons/creorx.svg" alt="CreoRx" height="32"> | <img src="logos/creorx.svg" alt="CreoRx" height="32"> | CreoRx | Pharmacy lien service that lets personal injury clients fill prescriptions with no upfront cost. | `creorx` | Other | No public guidelines found; [contact CreoRx](https://www.creorx.com/) | [redrawn](https://www.creorx.com/) |
| <img src="icons/dibcase.svg" alt="Dibcase" height="32"> | <img src="logos/dibcase.svg" alt="Dibcase" height="32"> | Dibcase | Case management software for legal and disability practices, with email, lead tracking and a client portal. | `dibcase` | Case management | No public guidelines found; [contact Dibcase](https://www.dibcase.com/) | [official](https://www.dibcase.com/favicon.svg) |
| <img src="icons/docketwise.svg" alt="Docketwise" height="32"> | <img src="logos/docketwise.svg" alt="Docketwise" height="32"> | Docketwise | Immigration law software for case management, immigration forms and client collaboration. | `docketwise` | Case management | [Brand guidelines](https://www.8am.com/newsroom/) | [redrawn](https://www.docketwise.com/) |
| <img src="icons/filevine.svg" alt="Filevine" height="32"> | <img src="logos/filevine.svg" alt="Filevine" height="32"> | Filevine | Case management and legal AI software that law firms and legal teams use to read, write and run casework. | `filevine` | Case management | No public guidelines found; [contact Filevine](https://www.filevine.com/) | [official](https://www.filevine.com/media/images/brand/favicons/favicon.svg) |
| <img src="icons/foundation-ai.svg" alt="Foundation AI" height="32"> | <img src="logos/foundation-ai.svg" alt="Foundation AI" height="32"> | Foundation AI | Document operations software that captures, organizes and routes the documents law firms receive. | `foundation-ai` | File storage | [Brand guidelines](https://foundationai.com/termsandconditions-FoundationAI.html) | [redrawn](https://foundationai.com/) |
| <img src="icons/jove.svg" alt="Jove" height="32"> | <img src="logos/jove.svg" alt="Jove" height="32"> | Jove | Case management and intake software for personal injury law firms. | `jove` | Case management | No public guidelines found; [contact Jove](https://www.jovelegal.com/) | [official](https://www.jovelegal.com/) |
| <img src="icons/lawmatics.svg" alt="Lawmatics" height="32"> | <img src="logos/lawmatics.svg" alt="Lawmatics" height="32"> | Lawmatics | Client intake, CRM and marketing automation software for law firms. | `lawmatics` | Case management | [Brand guidelines](https://www.lawmatics.com/terms-of-use) | [redrawn](https://www.lawmatics.com/) |
| <img src="icons/legalyze.svg" alt="Legalyze" height="32"> | <img src="logos/legalyze.svg" alt="Legalyze" height="32"> | Legalyze | AI for personal injury firms that turns case records into medical chronologies, billing summaries and demands. | `legalyze` | Other | No public guidelines found; [contact Legalyze](https://legalyze.ai/) | [official](https://legalyze.ai/) |
|  | <img src="logos/lexzur.svg" alt="Lexzur" height="32"> | Lexzur | AI platform that legal teams use to manage contracts and legal matters and to draft, review and automate work. | `lexzur` | Case management | No public guidelines found; [contact Lexzur](https://www.lexzur.com/) | [official](https://www.lexzur.com/wp-content/uploads/2026/08/lexzur-dark-logo.svg) |
| <img src="icons/litify.svg" alt="Litify" height="32"> | <img src="logos/litify.svg" alt="Litify" height="32"> | Litify | Legal software with built-in AI workflows for law firms and corporate legal departments. | `litify` | Case management | No public guidelines found; [contact Litify](https://www.litify.com/) | [redrawn](https://cdn.prod.website-files.com/69adc2a53c763eb9450db7ff/69adc2a53c763eb9450db854_LOGO.png) |
| <img src="icons/meruscase.svg" alt="MerusCase" height="32"> | <img src="logos/meruscase.svg" alt="MerusCase" height="32"> | MerusCase | Cloud-based legal practice management software that attorneys use to manage cases, calendars and billing. | `meruscase` | Case management | [Brand guidelines](https://branding.meruscase.com/) | [official](https://branding.meruscase.com/branding/images/logo-horizontal-lockup.svg) |
| <img src="icons/mycase.svg" alt="MyCase" height="32"> | <img src="logos/mycase.svg" alt="MyCase" height="32"> | MyCase | Legal practice management software for law firms, covering cases, clients, billing and payments. | `mycase` | Case management | [Brand guidelines](https://www.8am.com/newsroom/) | [official](https://www.mycase.com/) |
| <img src="icons/neos.svg" alt="Neos" height="32"> | <img src="logos/neos.svg" alt="Neos" height="32"> | Neos | Cloud-based case management software for personal injury law firms, from intake through settlement. | `neos` | Case management | No public guidelines found; [contact Neos](https://www.assemblysoftware.com/neos) | [redrawn](https://www.assemblysoftware.com/neos) |
| <img src="icons/neostella.svg" alt="Neostella" height="32"> | <img src="logos/neostella.svg" alt="Neostella" height="32"> | Neostella | Enterprise case management software that connects the people, data and workflows of law firms. | `neostella` | Case management | No public guidelines found; [contact Neostella](https://www.neostella.com/) | [official](https://neostella.com/wp-content/uploads/2025/10/neostella-logo.svg) |
| <img src="icons/practicepanther.svg" alt="PracticePanther" height="32"> | <img src="logos/practicepanther.svg" alt="PracticePanther" height="32"> | PracticePanther | Legal practice management software for law firms, with workflow automation, billing and time tracking. | `practicepanther` | Case management | [Brand guidelines](https://www.practicepanther.com/terms/) | [official](https://www.practicepanther.com/) |
| <img src="icons/primalaw.svg" alt="PrimaLaw" height="32"> | <img src="logos/primalaw.svg" alt="PrimaLaw" height="32"> | PrimaLaw | Case management and forms software for immigration lawyers and paralegals, including USCIS and EOIR forms. | `primalaw` | Case management | No public guidelines found; [contact PrimaLaw](https://prima.law/) | [official](https://prima.law/) |
| <img src="icons/quilia.svg" alt="Quilia" height="32"> | <img src="logos/quilia.svg" alt="Quilia" height="32"> | Quilia | Client communication platform for law firms that keeps clients updated on their case and their case file current. | `quilia` | Other | [Brand guidelines](https://www.quilia.com/media-kit) | [official](https://www.quilia.com/) |
| <img src="icons/runsensible.svg" alt="RunSensible" height="32"> | <img src="logos/runsensible.svg" alt="RunSensible" height="32"> | RunSensible | All-in-one legal practice management software that automates billing, scheduling, documents and client messages. | `runsensible` | Case management | No public guidelines found; [contact RunSensible](https://www.runsensible.com/) | [official](https://www.runsensible.com/wp-content/uploads/2021/09/RunSensible-logo.svg) |
|  | <img src="logos/smartadvocate.svg" alt="SmartAdvocate" height="32"> | SmartAdvocate | Case management software for law firms, with document organization, communication and automation tools. | `smartadvocate` | Case management | [Brand guidelines](https://www.smartadvocate.com/terms-of-service) | [redrawn](https://www.smartadvocate.com/) |
| <img src="icons/smokeball.svg" alt="Smokeball" height="32"> | <img src="logos/smokeball.svg" alt="Smokeball" height="32"> | Smokeball | Legal practice management software for law firms, with automatic time tracking, document automation and billing. | `smokeball` | Case management | No public guidelines found; [contact Smokeball](https://www.smokeball.com/) | [official](https://www.smokeball.com/) |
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
