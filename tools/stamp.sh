#!/usr/bin/env bash
# Copied on 8 Dec 2026 from qrious-art, QriousArt by AJ, with thanks (tools/stamp.sh), and made to reach pages in folders.
# Stamps the pages with the number of the save they were built from.
# GitHub runs it on its own copy just before the upload (.github/workflows/publish.yml):
#   bash tools/stamp.sh <the save's number>
# It does two things:
#   1. Every page carries the number (meta name=build), so the live read can tell old from new, and a page
#      that loads a room's picture script (js/timeline.js) asks for it by a new address too.
#   2. Every page asks for its scripts and its styles with the number on the end (js/core.js?v=9a313546).
#      WHY: a server keeps a speed copy of scripts and styles and goes on handing out the old one
#      after a save. A new address is a new file to it.
# Never run it on the project itself and save the result: the pages in the project stay plain.
set -eu
cd "$(dirname "$0")/.."
sha="${1:-}"
case "$sha" in ""|*[!0-9a-f]*) echo "Give the save's number (letters a-f and digits only)."; exit 1 ;; esac
short="${sha:0:8}"

n=0
while IFS= read -r page; do
  sed -i "s/content=\"BUILD_ID\"/content=\"${sha}\"/" "$page"
  sed -i -E "s#(src=\"[A-Za-z0-9._/-]+\\.js|href=\"[A-Za-z0-9._/-]+\\.css)\"#\\1?v=${short}\"#g" "$page"
  n=$((n + 1))
done < <(find public -name '*.html')

# Say so, and stop the upload if a page was missed.
left="$(grep -rlE '(src="[A-Za-z0-9._/-]+\.js"|href="[A-Za-z0-9._/-]+\.css")' --include='*.html' public || true)"
if [ -n "$left" ]; then echo "These pages still ask for a script or a style without the number: $left"; exit 1; fi
left="$(grep -rL "content=\"${sha}\"" --include='*.html' public || true)"
if [ -n "$left" ]; then echo "These pages did not take the number: $left"; exit 1; fi
echo "Stamped ${n} pages with ${short}."
