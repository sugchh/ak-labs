#!/bin/sh
# Switches the hooks on (DEV-5): copies them into the folder that git reads by
# itself. package.json's prepare script runs it at an install, but not when no
# package is new: after a hook changes, run `pnpm run prepare`.
#
# git can also read them from .githooks, through core.hooksPath, as the old
# store does. But then a branch brings hooks of its own, and checking out a
# stranger's pull request runs its post-checkout here. So this takes that
# setting away again, where an earlier install left it.
set -eu
hooks="$(git rev-parse --git-common-dir)/hooks"
mkdir -p "$hooks"
for hook in commit-msg pre-commit pre-push; do
  cp ".githooks/$hook" "$hooks/$hook"
  chmod +x "$hooks/$hook"
done
git config --local --unset core.hooksPath '^\.githooks$' || true
