#!/usr/bin/env bash
# Push the site and wait for GitHub Pages to publish it.
# Run from the site directory: bash deploy.sh
#
# Pages itself is switched on once in the repository settings
# (Settings → Pages → Deploy from a branch → main / (root)); the API token
# available here cannot create the Pages site.
set -euo pipefail

REPO="rush2322/Seoul-uncle"
BRANCH="main"
URL="https://rush2322.github.io/Seoul-uncle/"

echo "→ pushing $BRANCH to $REPO"
git push -u origin "$BRANCH"

echo "→ waiting for the build"
for i in $(seq 1 30); do
  status=$(gh api "repos/$REPO/pages/builds/latest" --jq '.status' 2>/dev/null || echo "unknown")
  echo "  $i: $status"
  [ "$status" = "built" ] && break
  sleep 10
done

echo "→ $URL"
curl -s -o /dev/null -w "  HTTP %{http_code}\n" "$URL"
