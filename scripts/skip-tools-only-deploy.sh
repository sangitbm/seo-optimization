#!/bin/sh
# Vercel "Ignored Build Step": exit 0 = skip the deployment, exit 1 = build.
#
# The site reads content/tools.json live (lib/live-tools.ts), so a save from
# /admin/tools needs no build. Compare with the last successful deployment, not
# the last commit, so another change still waiting to deploy is never skipped.
[ -n "$VERCEL_GIT_PREVIOUS_SHA" ] || exit 1
git diff --quiet "$VERCEL_GIT_PREVIOUS_SHA" HEAD -- . ':(exclude)content/tools.json' 2>/dev/null || exit 1
echo "Only content/tools.json changed since the last deployment; skipping."
exit 0
