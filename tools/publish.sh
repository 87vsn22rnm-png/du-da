#!/usr/bin/env bash
# Builds the public site in the gh-pages branch. Only the files the app needs are published.
#   tools/publish.sh test          put the committed version at /test/
#   tools/publish.sh prod vX.Y.Z   put a tagged version at / (only after sign-off)
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
# The gold price job also commits to gh-pages, so take its latest first. data/ holds only that price file and is kept.
git fetch -q origin gh-pages && { git merge-base --is-ancestor gh-pages origin/gh-pages 2>/dev/null && git branch -qf gh-pages origin/gh-pages || true; }
FILES=(index.html sw.js manifest.webmanifest css js icons fonts)
mode=${1:-}; case $mode in test) ref=HEAD;; prod) ref=${2:?prod needs a tag}; git rev-parse -q --verify "refs/tags/$ref" >/dev/null || { echo "No tag $ref"; exit 1; };; *) sed -n '2,5p' "$0"; exit 1;; esac
[ "$mode" = prod ] || [ -z "$(git status --porcelain)" ] || { echo "Commit first"; exit 1; }
work=$(mktemp -d); trap 'git worktree remove --force "$work" 2>/dev/null || true' EXIT
if git rev-parse -q --verify refs/heads/gh-pages >/dev/null; then git worktree add -q "$work" gh-pages
elif git rev-parse -q --verify refs/remotes/origin/gh-pages >/dev/null; then git worktree add -q -b gh-pages "$work" origin/gh-pages
else git worktree add -q --orphan -b gh-pages "$work"; cp tools/soon.html "$work/index.html"; touch "$work/.nojekyll"; fi
if [ "$mode" = test ]; then mkdir -p "$work/test/data"; (cd "$work/test" && rm -rf "${FILES[@]}"); touch "$work/test/data/.keep"; git archive "$ref" "${FILES[@]}" | tar x -C "$work/test"
else (cd "$work" && rm -rf "${FILES[@]}"); git archive "$ref" "${FILES[@]}" | tar x -C "$work"; mkdir -p "$work/data"; touch "$work/data/.keep"; for f in gold fx; do [ -f "$work/data/$f.json" ] || cp "$work/test/data/$f.json" "$work/data/" 2>/dev/null || true; done; fi
git -C "$work" add -A
git -C "$work" diff --cached --quiet && { echo "Nothing new"; exit 0; }
git -C "$work" commit -qm "Publish $mode: $(git describe --tags --always "$ref")"
echo "Ready. Now: git push origin gh-pages"
