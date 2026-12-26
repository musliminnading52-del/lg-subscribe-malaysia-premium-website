#!/usr/bin/env bash
# Build the site and publish it to GitHub Pages (branch gh-pages).  usage: bash scripts/pages.sh
set -euo pipefail
cd "$(dirname "$0")/.."
url=$(git remote get-url origin); url=${url%.git}
repo=${url##*/}; owner=$(basename "${url%/*}")
BASE_PATH="/$repo" SITE_URL="https://$owner.github.io/$repo" npm run build
touch out/.nojekyll  # without it GitHub Pages drops the _next folder
tree=$(mktemp -d)
GIT_INDEX_FILE="$tree/index" git --work-tree=out add -A -f .
commit=$(git commit-tree "$(GIT_INDEX_FILE="$tree/index" git write-tree)" -m "Publish $(git rev-parse --short HEAD)")
git push -f origin "$commit:refs/heads/gh-pages"
rm -rf "$tree"
