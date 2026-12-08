#!/usr/bin/env bash
# Copied on 8 Dec 2026 from qrious-art, QriousArt by AJ, with thanks (tools/check.sh), and made the Commons' own.
# The quick round: the rules in CLAUDE.md, checked by a machine.
# Run it before every save:  bash tools/check.sh
# GitHub runs it again on every save to main, before anything is uploaded (.github/workflows/publish.yml).
# Each line it prints is PASS or FAIL. One FAIL stops the upload.
# A check is only ever made stricter here. To loosen one, ask Clive first.
set -u
cd "$(dirname "$0")/.."
fail=0
say()  { echo "FAIL  $1"; fail=1; }
ok()   { echo "PASS  $1"; }

# Text files in the project, never the .git folder, never pictures (-I skips them).
scan() { grep -rIE --exclude-dir=.git --exclude-dir=node_modules --exclude-dir=qriouscommons-private "$@"; }

# ---------------------------------------------------------------- 1. the pages and their files
[ -f public/index.html ] && ok "The front door is there." || say "public/index.html is missing."
nostamp="$(grep -rL 'content="BUILD_ID"' --include='*.html' public 2>/dev/null | tr '\n' ' ')"
[ -z "$nostamp" ] && ok "Every page carries the build stamp." || say "These pages have lost their build stamp (meta name=build, content=BUILD_ID): $nostamp"

# Every file a page or a stylesheet asks for must be in public/.
missing=""
want() { # $1 = the file that asks, $2 = what it asks for
  local ref="$2" base
  ref="${ref%%#*}"; ref="${ref%%\?*}"
  case "$ref" in ""|http:*|https:*|//*|mailto:*|tel:*|data:*|blob:*|javascript:*|about:*) return ;; esac
  case "$ref" in /*) base="public$ref" ;; *) base="$(dirname "$1")/$ref" ;; esac
  [ -e "$base" ] || missing="$missing $1 asks for $2;"
}
while IFS= read -r page; do
  while IFS= read -r ref; do want "$page" "$ref"; done < <(grep -oE '(src|href|poster)="[^"]*"' "$page" | sed -E 's/^[a-z]+="//; s/"$//')
done < <(find public -name '*.html')
while IFS= read -r sheet; do
  while IFS= read -r ref; do want "$sheet" "$ref"; done < <(grep -oE 'url\([^)]*\)' "$sheet" | grep -v 'url(#' | sed -E "s/^url\(//; s/\)$//; s/^[\"']//; s/[\"']$//")
done < <(find public -name '*.css')
[ -z "$missing" ] && ok "Every file a page asks for is there." || say "A page asks for a file that is not there:$missing"

# A server keeps a speed copy of scripts and styles, so the upload puts the save's number on the end of
# each address (tools/stamp.sh). That only works if every page asks for them in the one plain way.
odd=""
while IFS= read -r page; do
  while IFS= read -r tag; do
    echo "$tag" | grep -qE '^<script src="[A-Za-z0-9._/-]+\.js"></script>$' || odd="$odd $page: $tag;"
  done < <(grep -oE '<script[^>]*>(</script>)?' "$page" || true)
  while IFS= read -r tag; do
    echo "$tag" | grep -qE '^<link rel="stylesheet" href="[A-Za-z0-9._/-]+\.css">$' || odd="$odd $page: $tag;"
  done < <(grep -oE '<link[^>]*>' "$page" || true)
done < <(find public -name '*.html')
[ -z "$odd" ] && ok "Every page asks for its scripts and styles in the way the stamp can reach, and writes no script into the page itself." || say "The stamp would miss these, so the live site could run old files:$odd"
grep -q 'bash tools/stamp.sh' .github/workflows/publish.yml 2>/dev/null && [ -f tools/stamp.sh ] && ok "The upload stamps the pages (tools/stamp.sh)." || say "The upload no longer runs tools/stamp.sh, so the live site could run old scripts."

# Every script is at least well formed (needs node; GitHub's computer has it).
if command -v node >/dev/null 2>&1; then
  bad=""
  while IFS= read -r f; do node --check "$f" >/dev/null 2>&1 || bad="$bad $f"; done < <(find public tools -name '*.js')
  [ -z "$bad" ] && ok "Every script is well formed." || say "These scripts have a mistake in them:$bad"
  bad=""
  while IFS= read -r f; do node -e 'JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"))' "$f" >/dev/null 2>&1 || bad="$bad $f"; done < <(find public -name '*.json')
  [ -z "$bad" ] && ok "Every list can be read." || say "These lists have a mistake in them:$bad"
elif [ -n "${CI:-}" ]; then
  say "node is missing on GitHub's computer, so the scripts could not be checked."
else
  echo "WAIT  node is not on this computer, so the scripts were not checked here. GitHub checks them."
fi

# ---------------------------------------------------------------- 2. the rooms and the pieces
# The room contract (docs/ROOMS.md): every room in public/rooms.json keeps every part of it.
# A piece made on day one still plays later: every published piece carries its version number.
if command -v node >/dev/null 2>&1; then
  out="$(node tools/check-pieces.js rooms 2>&1)"; rc=$?
  [ $rc -eq 0 ] && ok "$out" || say "$out"
  out="$(node tools/check-pieces.js pieces 2>&1)"; rc=$?
  [ $rc -eq 0 ] && ok "$out" || say "$out"
fi
[ -f docs/ROOMS.md ] && ok "The room contract is written down (docs/ROOMS.md)." || say "docs/ROOMS.md is missing."
grep -q 'app: "qriousart", v: 1,' public/rooms/art/engine.js 2>/dev/null && ok "A new drawing is stamped with its maker and its version number (public/rooms/art/engine.js)." || say "public/rooms/art/engine.js no longer stamps a new drawing with app and v. A drawing made on day one must still play."

# ---------------------------------------------------------------- 3. the house rules
dash=$'\xe2\x80\x94'
found="$(scan -l -e "$dash" -e '&mdash;' -e '&#8212;' -e '&#x2014;' -e '\\u2014' public docs tools retired .github ./*.md 2>/dev/null | grep -v '^tools/check.sh$' | tr '\n' ' ')"
[ -z "$found" ] && ok "No em dashes." || say "An em dash was found in: $found"

# Anything shaped like a key, a token, a password or a login written into a file.
keys='-----BEGIN [A-Z ]*PRIVATE KEY|AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9_-]{24,}|xox[baprs]-[A-Za-z0-9-]{10,}|AIza[0-9A-Za-z_-]{30,}|(password|passwd|pwd|secret|api[_-]?key|token)[[:space:]]*[:=][[:space:]]*["'"'"'][^"'"'"'$ ]{6,}["'"'"']|ftps?://[A-Za-z0-9]|[A-Za-z0-9._-]+:[^@/[:space:]$]{4,}@[a-z0-9.-]+\.[a-z]{2,}'
found="$(scan -il -e "$keys" public docs tools .github ./*.md 2>/dev/null | grep -v '^tools/check.sh$' | tr '\n' ' ')"
[ -z "$found" ] && ok "Nothing that looks like a key, a password or a login." || say "Something that looks like a key, a password or a login is in: $found"
[ ! -e upload-settings.json ] && [ ! -e public/upload-settings.json ] && ok "No saved upload settings in the project." || say "upload-settings.json must never be in the project."

# THIS REPO IS PUBLIC: no email address is written anywhere in it.
found="$(scan -l '[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}' public docs tools ./*.md 2>/dev/null | grep -v '^tools/check.sh$' | tr '\n' ' ')"
[ -z "$found" ] && ok "No email address is written in the project." || say "Something that looks like an email address is in: $found"

# Nothing is loaded from another site. A link a person presses is fine: <a href="https://..."> is not caught here.
found="$(scan -l 'src="(https?:)?//|<link[^>]*href="(https?:)?//|url\((https?:)?//|@import|fetch\(["'"'"'](https?:)?//|importScripts|<iframe|<object|<embed|<form[^>]*action="(https?:)?//' public 2>/dev/null | tr '\n' ' ')"
[ -z "$found" ] && ok "Nothing loads from another site." || say "Something loads from another site in: $found"
found="$(scan -il 'google-analytics|googletagmanager|gtag\(|plausible\.io|matomo|hotjar|clarity\.ms|connect\.facebook|fbq\(|mixpanel|cdn\.segment' public 2>/dev/null | tr '\n' ' ')"
[ -z "$found" ] && ok "No analytics." || say "Analytics found in: $found"
found="$(scan -il 'api\.anthropic\.com|api\.openai\.com|generativelanguage\.googleapis|api\.mistral\.ai|openrouter\.ai|api\.replicate\.com|api-inference\.huggingface' public tools .github 2>/dev/null | grep -v '^tools/check.sh$' | tr '\n' ' ')"
[ -z "$found" ] && ok "No AI is called." || say "An AI service is called in: $found"
found="$(scan -il 'checkout|stripe|paypal|pay now|add to (cart|basket)|card number' public 2>/dev/null | tr '\n' ' ')"
[ -z "$found" ] && ok "Nothing is sold." || say "A payment word is in: $found"

# 18+ and invite-only: the front door says so in plain words, and describes no door it does not have.
grep -q 'Invite only, 18 and over\. Nobody can join yet\.' public/index.html 2>/dev/null && ok "The front door says: invite only, 18 and over, nobody can join yet." || say "public/index.html has lost its notice: Invite only, 18 and over. Nobody can join yet."
found="$(grep -liE '<form|<input[^>]*type="(email|text|password)"|<textarea|sign ?up|join now|register' public/index.html 2>/dev/null | tr '\n' ' ')"
[ -z "$found" ] && ok "The front door has no form, no email box and no way to join." || say "The front door must have no form, no email box and no offer to join: $found"

# One cookie only, the keeper's sign-in: set in public/api/keeper.php and nowhere else,
# never readable by a script, never sent from another site, and only ever sent back to the api/ folder.
found="$(scan -il 'document\.cookie|setcookie\(|session_start\(' public 2>/dev/null | grep -v '^public/api/keeper\.php$' | tr '\n' ' ')"
[ -z "$found" ] && ok "No cookies, apart from the keeper's sign-in." || say "A cookie is set or read in: $found"
if [ -f public/api/keeper.php ]; then
  grep -q "'path' => '/api/'" public/api/keeper.php && grep -q "'httponly' => true" public/api/keeper.php && grep -q "'samesite' => 'Strict'" public/api/keeper.php \
    && ok "The keeper's cookie is kept to the api/ folder, out of reach of scripts and other sites." \
    || say "The keeper's cookie must keep path /api/, httponly and SameSite Strict (public/api/keeper.php)."
  [ "$(grep -c 'setcookie(' public/api/keeper.php)" = "1" ] && ok "The cookie is set in one place only." || say "public/api/keeper.php must set its cookie in one place only (the function sendCookie)."
  # The SAFE part stays its size: the seven questions agreed, and no more. A new one needs Clive's yes first.
  asked="$(grep -oE "(case '[a-z-]+':|\\\$a === '[a-z-]+')" public/api/keeper.php | grep -oE "'[a-z-]+'" | tr -d "'" | sort -u | tr '\n' ' ')"
  [ "$asked" = "hide ping setup show signin signout state " ] && ok "The keeper's sign-in answers its seven questions and no more." || say "public/api/keeper.php answers other questions than the seven agreed ($asked). Anything more on the server needs Clive's yes first."
  # It takes a few words and nothing else: it never reads a file that was sent, and writes only its own files.
  ! grep -qE '\$_FILES|move_uploaded_file|\$_REQUEST|eval\(|exec\(|shell_exec|system\(|passthru|include|require' public/api/keeper.php \
    && [ "$(grep -c 'file_put_contents(' public/api/keeper.php)" = "2" ] && [ "$(grep -c "php://input', false, null, 0, 8192" public/api/keeper.php)" = "1" ] \
    && ok "The keeper's sign-in takes a few words only, and writes only its own files." \
    || say "public/api/keeper.php has changed how it reads what is sent or what it writes. That needs Clive's yes first."
  grep -q "if (hasPassword()) out(409" public/api/keeper.php && ok "The password can be chosen once only, and nobody can sign up." || say "public/api/keeper.php must refuse to choose a password when one is already chosen."
fi

# Nothing a visitor makes or types is sent anywhere: no server code but the keeper's, no forms that send,
# and only the one script asks the server's code anything.
found="$(find public \( -name '*.php' -o -name '*.cgi' -o -name '*.py' -o -name '*.phtml' -o -name '*.pl' \) ! -path public/api/keeper.php | tr '\n' ' ')"
[ -z "$found" ] && ok "No server code apart from the keeper's sign-in." || say "Server code is in public/: $found That needs Clive's yes and the SAFE rules first."
found="$(scan -il '<form[^>]*action=|method="post"|XMLHttpRequest|sendBeacon|new WebSocket|EventSource|fetch\([^)]*(POST|PUT|DELETE)|method: *"(POST|PUT|DELETE)"' public 2>/dev/null | grep -v '^public/js/keeper\.js$' | grep -v '^public/api/keeper\.php$' | tr '\n' ' ')"
[ -z "$found" ] && ok "Only the keeper's one script sends anything to the server (public/js/keeper.js)." || say "Something sends data away from the device in: $found That needs Clive's yes first."
found="$(grep -rlE 'api/|keeper\.php|hidden\.json' --include='*.js' --include='*.html' public 2>/dev/null | grep -v '^public/js/keeper\.js$' | tr '\n' ' ')"
[ -z "$found" ] && ok "No script but js/keeper.js asks the server's code anything." || say "The api/ folder is named in: $found Only public/js/keeper.js may ask it anything."
# A room's own scripts read the site's own plain files and nothing else.
found="$(grep -rlE 'fetch\(' --include='*.js' public/rooms 2>/dev/null | while IFS= read -r f; do grep -E 'fetch\(' "$f" | grep -qvE 'fetch\((QC\.root \+ )?"(\.\./\.\./)?studios/' && echo "$f"; done | tr '\n' ' ')"
[ -z "$found" ] && ok "The rooms fetch nothing but published pieces from a studio's folder." || say "A room's script fetches something else in: $found"

# The server writes these itself. In the project they would overwrite the keeper's hidden pieces, or worse, his password.
found="$(find public/api \( -name 'hidden.json' -o -path 'public/api/private*' -o -name 'password.php' -o -name 'signins.php' -o -name 'tries.php' -o -name 'hidden.php' \) 2>/dev/null | tr '\n' ' ')"
[ -z "$found" ] && [ -z "$(git ls-files qriouscommons-private 2>/dev/null)" ] && ok "The server's own sign-in files are not in the project." || say "These belong to the server only and must not be in the project: $found qriouscommons-private/"
if [ -f public/api/keeper.php ]; then
  if command -v php >/dev/null 2>&1; then
    php -l public/api/keeper.php >/dev/null 2>&1 && ok "The sign-in code is well formed." || say "public/api/keeper.php has a mistake in it (php -l)."
  elif [ -n "${CI:-}" ]; then
    say "php is missing on GitHub's computer, so the sign-in code could not be checked."
  else
    echo "WAIT  php is not on this computer, so the sign-in code was not checked here. GitHub checks it."
  fi
  [ -f public/api/.htaccess ] && grep -q 'Require all denied' public/api/.htaccess && ok "The api/ folder is shut apart from the sign-in and the hidden list." || say "public/api/.htaccess must shut the api/ folder (Require all denied)."
fi

# Copied code is named as a copy at its top, with where from and the date.
unnamed=""
for f in public/rooms/art/engine.js public/rooms/art/store.js public/rooms/art/studio.js public/rooms/art/replay.js public/rooms/art/art.css \
         public/rooms/art/studio.html public/rooms/art/replay.html public/api/keeper.php public/js/keeper.js public/js/signin.js public/signin.html \
         tools/check.sh tools/stamp.sh tools/build-index.js .github/workflows/publish.yml .github/scripts/ftp-seed-state.sh; do
  head -n 8 "$f" 2>/dev/null | grep -qE 'Copied on [0-9]+ [A-Z][a-z]+ [0-9]{4} from ' || unnamed="$unnamed $f"
done
[ -z "$unnamed" ] && ok "Every copied file is named as a copy at its top, with where from and the date." || say "These copied files have lost the note at their top (Copied on <date> from ...):$unnamed"

# Every part has a switch in the one list.
miss=""
for s in charter art words studio signin artzoom artblend; do grep -qE "^    $s: (true|false)," public/js/core.js || grep -qE "^    $s: (true|false) " public/js/core.js || miss="$miss $s"; done
[ -z "$miss" ] && ok "Every part has its switch in the one list (QC.SWITCHES, public/js/core.js)." || say "These parts have lost their switch in public/js/core.js:$miss"

# ---------------------------------------------------------------- 4. the weight
bytes="$(find public -type f ! -path 'public/studios/*' -exec cat {} + | wc -c | tr -d ' ')"
kb=$(( (bytes + 1023) / 1024 ))
[ "$bytes" -le 512000 ] && ok "The site's own files are ${kb} KB (the limit is 500, not counting the studios' pieces)." || say "The site's own files are ${kb} KB. The limit is 500 KB, not counting the studios' pieces."
big="$(find public/studios -type f -size +12M 2>/dev/null | tr '\n' ' ')"
[ -z "$big" ] && ok "No published piece is over 12 MB." || say "Over 12 MB: $big"

echo
[ "$fail" -eq 0 ] && echo "The quick round passed." || { echo "The quick round FAILED."; exit 1; }
