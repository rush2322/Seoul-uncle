#!/usr/bin/env bash
# Push the site and make sure GitHub Pages is serving it.
# Run from the site directory: bash deploy.sh
set -euo pipefail

REPO="rush2322/seoul-uncle"
BRANCH="main"
URL="https://rush2322.github.io/seoul-uncle/"

echo "→ pushing $BRANCH to $REPO"
git push -u origin "$BRANCH" --force-with-lease

echo "→ checking Pages"
if gh api "repos/$REPO/pages" >/dev/null 2>&1; then
  echo "  Pages already enabled"
else
  echo "  enabling Pages from $BRANCH / (root)"
  gh api --method POST "repos/$REPO/pages" \
    -f "source[branch]=$BRANCH" -f "source[path]=/" >/dev/null
fi

echo "→ waiting for the build"
for i in $(seq 1 40); do
  status=$(gh api "repos/$REPO/pages/builds/latest" --jq '.status' 2>/dev/null || echo "unknown")
  echo "  $i: $status"
  [ "$status" = "built" ] && break
  sleep 8
done

echo "→ $URL"
curl -s -o /dev/null -w "  HTTP %{http_code}\n" "$URL"
