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
hooks="$(git rev-parse --path-format=absolute --git-common-dir)/hooks"
mkdir -p "$hooks"

is_there() { [ -e "$1" ] || [ -L "$1" ]; }
# git holds each version of the repo's own hooks, so only someone else's would be lost.
is_ours() {
  cmp -s "$1" ".githooks/$2" ||
    git cat-file -e "$(git hash-object --no-filters "$1" 2>/dev/null)" 2>/dev/null
}
for hook in commit-msg pre-commit pre-push; do
  if is_there "$hooks/$hook" && ! is_ours "$hooks/$hook" "$hook"; then
    kept="$hooks/$hook.kept"
    n=1
    while is_there "$kept"; do
      n=$((n + 1))
      kept="$hooks/$hook.kept.$n"
    done
    mv "$hooks/$hook" "$kept"
    echo "install-hooks: a $hook hook of your own was there. It is kept as $kept, and git no longer runs it" >&2
  fi
  # Not through a link to .githooks, which would run a branch's hook.
  rm -f "$hooks/$hook"
  cp ".githooks/$hook" "$hooks/$hook"
  chmod +x "$hooks/$hook"
done

git config --local --unset core.hooksPath '^\.githooks$' || true
# Another core.hooksPath, such as a global one, would leave these unread. The repo's own setting wins
# over a global one, and names git's own folder, so no branch brings a hook.
read_from() { git rev-parse --path-format=absolute --git-path hooks; }
before="$(read_from)"
[ "$before" != "$hooks" ] || exit 0
git config --local core.hooksPath "$hooks"
if [ "$(read_from)" != "$hooks" ]; then
  echo "install-hooks: git reads its hooks from $before, so this repo's never run. Take that core.hooksPath away, then run: pnpm run prepare" >&2
  exit 1
fi
echo "install-hooks: git read its hooks from $before. In this repo it now reads $hooks alone" >&2
