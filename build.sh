#!/bin/sh
# Builds the public site into dist/ (used by Vercel; mirrors .github/workflows/pages.yml).
set -e
node tools/catalog.js
rm -rf dist && mkdir dist
cp index.html sw.js config.js cloud.js auth.js install.js export.js social.js home.js library.js creations.js profile.js rec.js circle.js trial.js growth.js share.js scrap.js art.js photos.js privacy.html terms.html manifest.webmanifest dist/
cp -r icons dist/icons
cp -r img dist/img
ls dist/img/covers | grep -Ei '\.(jpe?g|png|webp)$' | awk 'BEGIN{printf "["} {printf "%s\"%s\"", (NR>1?",":""), $0} END{print "]"}' > dist/img/covers/manifest.json
SITE_URL="${SITE_URL:-}"
if [ -z "$SITE_URL" ] && [ -n "$VERCEL_PROJECT_PRODUCTION_URL" ] && [ "$VERCEL_ENV" = "production" ]; then SITE_URL="https://$VERCEL_PROJECT_PRODUCTION_URL/"; fi
if [ -n "$SITE_URL" ]; then sed -i "s#__SITE_URL__#${SITE_URL}#g" dist/index.html dist/config.js; fi
STAMP=$(printf '%s' "${VERCEL_GIT_COMMIT_SHA:-$(date +%s)}" | cut -c1-8)
sed -i "s#reelwish-dev#reelwish-${STAMP}#" dist/sw.js
echo "built dist/ (site url: ${SITE_URL:-unset}, cache: reelwish-${STAMP})"
