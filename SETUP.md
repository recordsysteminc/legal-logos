# Maintainer setup

How `recordsysteminc/legal-logos` is configured. The repo has **no secrets**:
pull request checks use the built-in `GITHUB_TOKEN`, and npm publishing uses
npm trusted publishing (OIDC). There are no AI or LLM calls anywhere.

## How it works

- `main` holds only sources: `brands/*.json`, `icons/*.svg`, `logos/*.svg`,
  the scripts, workflows and docs. Contributors never build anything.
- **Check** (`check.yml`) runs on every pull request: SVG safety, the color
  rule, the metadata schema, the tests, a typecheck and a deterministic
  build. Problems show as annotations on the changed files. A `source` off the
  brand's own domain is a warning only.
- **Preview comment** (`preview-comment.yml`) runs after Check and comments
  the changed marks rendered on light and dark. The images are committed to
  the `previews` branch, which it creates the first time. It runs main's
  code, never the pull request's, and checks every file in the artifact.
- **Release** (`release.yml`) runs on every push to main. When the built
  package differs from the last release, it picks the next CalVer version
  (`YYYY.M.MICRO`), writes the CHANGELOG entry, builds `package/` and commits
  it on the tag `v<version>`. It also moves the tag `latest`, which the
  README's logo link uses. Then it publishes `package/` to npm and creates a
  GitHub release. Nothing is ever committed to main, so main stays fully
  protected. The generated files (index.json, the README logo table, dist/,
  src/, CHANGELOG.md) live under `package/` on each tag and in the npm
  package.

## Settings

### Rules for `main`

Settings → Rules → Rulesets → New branch ruleset:

- Name: `main`. Enforcement: Active. Target: the default branch.
- Bypass list: **Organization admin**, mode "For pull requests only". GitHub
  doesn't let you approve your own pull request, so this lets a maintainer
  merge their own; direct pushes to main stay blocked for everyone.
- Restrict deletions: on. Block force pushes: on.
- Require a pull request before merging: on.
  - Required approvals: **1**.
  - Dismiss stale pull request approvals when new commits are pushed: on.
  - Require review from Code Owners: on (`.github/CODEOWNERS` names
    `@kennyeliason` for everything).
  - Require approval of the most recent reviewable push: on.
- Require status checks to pass: on, with **`check`** (the Check workflow's
  job) required. Require branches to be up to date: off. `preview` is
  informative and not required.

### General

- Pull Requests: allow squash merging; **Allow auto-merge: off**;
  automatically delete head branches: on.
- Issues: on (the takedown form is `.github/ISSUE_TEMPLATE/takedown.yml`).

### Actions

Settings → Actions → General:

- The organization only runs Actions in repositories it lists (Organization
  settings → Actions → General → selected repositories); `legal-logos` is on
  that list. Allowed actions: GitHub-owned only (the workflows use
  `actions/checkout`, `setup-node`, `upload-artifact`, `download-artifact`).

- Fork pull request workflows from outside collaborators: "Require approval
  for first-time contributors" (the default). Approve a first-time brand's
  run once, after a glance at the diff.
- Workflow permissions: **Read repository contents** (each workflow asks for
  the write access it needs). "Allow GitHub Actions to create and approve
  pull requests": off.

### Variables and secrets

- Variables: `PUBLISH_ENABLED` = `true`. Leave it unset until the package
  is set up on npm (below); until then the Release workflow does nothing.
- Secrets: **none**.

## npm trusted publishing

npm can only link a trusted publisher to a package that already exists, so
the first version is published by hand, from a maintainer's machine:

```sh
git checkout main && git pull
npm ci
node scripts/release.ts            # builds package/ as the first version
bash scripts/tag-release.sh <version printed above>
npm login
npm publish ./package --access public
git push origin refs/tags/v<version> && git push --force origin refs/tags/latest
gh release create v<version> --title <version> --notes-file release-notes.md
git checkout main
```

Then link the package to this repo's release workflow, with npm 11.10 or
later:

```sh
npm trust github legal-logos --repo recordsysteminc/legal-logos --file release.yml
```

(Check the flags with `npm trust github --help`. The same setting is on
npmjs.com → legal-logos → Settings → Trusted publishing: GitHub Actions,
organization `recordsysteminc`, repository `legal-logos`, workflow
`release.yml`.) After that, set "Publishing access" to "Require two-factor
authentication and disallow tokens", so only the workflow can publish.

Finally set the variable `PUBLISH_ENABLED` to `true`. From then on, each
merge that changes a brand ships a version within a few minutes. The
workflow needs npm 11.5.1 or later and Node 24, and it updates npm itself.

## Going public

1. Push this repository's `main` (seeded from the staging copy).
2. Apply the rules and settings above.
3. Make the repository public. The preview images (on the `previews` branch)
   show in comments for everyone only once it is public; while it is
   private, open the image links signed in.
4. Do the first release and npm trusted publishing (above), then set
   `PUBLISH_ENABLED`.
