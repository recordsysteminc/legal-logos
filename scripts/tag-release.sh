#!/usr/bin/env bash
# Commits package/ (from scripts/release.ts) on a detached commit and tags it
# v<version> and latest. Pushing the tags is left to the caller: release.yml,
# or a maintainer for the first release (SETUP.md).
set -euo pipefail
version="${1:?usage: scripts/tag-release.sh <version>}"
if ! [[ "$version" =~ ^[0-9]{4}\.[0-9]{1,2}\.[0-9]+$ ]]; then
  echo "Not a CalVer version: $version" >&2
  exit 1
fi
if [ "$(node -p "require('./package/package.json').version")" != "$version" ]; then
  echo "package/ is not $version; run node scripts/release.ts first" >&2
  exit 1
fi
git checkout --detach
git add --force package
git commit --quiet -m "release: $version"
git tag -a "v$version" -m "legal-logos $version"
git tag --force latest
echo "Tagged v$version and latest at $(git rev-parse --short HEAD)"
