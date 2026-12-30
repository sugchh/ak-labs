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

is_there() { [ -e "$1" ] || [ -L "$1" ]; }
# Moves what someone put there out of the way, under a name that is free, and says so.
keep() {
  kept="$1.kept"
  n=1
  while is_there "$kept"; do
    n=$((n + 1))
    kept="$1.kept.$n"
  done
  mv "$1" "$kept"
  echo "install-hooks: $1 was your own. It is kept as $kept, and git no longer runs it" >&2
}
# Whether a hook is the repo's own, as it stands or as a commit had it.
is_ours() {
  cmp -s "$1" ".githooks/$2" && return
  was="$(git hash-object --no-filters "$1" 2>/dev/null)" || return
  git log --all --format= --raw --no-abbrev -- ".githooks/$2" | grep -q "$was"
}

# Through a link these copies would land in another folder, which may be .githooks itself.
[ ! -L "$hooks" ] || keep "$hooks"
mkdir -p "$hooks"
for hook in commit-msg pre-commit pre-push; do
  if is_there "$hooks/$hook" && ! is_ours "$hooks/$hook" "$hook"; then keep "$hooks/$hook"; fi
  # Not through a link to .githooks, which would run a branch's hook.
  rm -f "${hooks:?}/${hook:?}"
  cp ".githooks/$hook" "$hooks/$hook"
  chmod +x "$hooks/$hook"
done

git config --local --unset-all core.hooksPath '^\.githooks$' || true
# Another core.hooksPath, such as a global one, would leave these unread. The repo's own setting wins
# over a global one, and names git's own folder, so no branch brings a hook.
if other="$(git config --get core.hooksPath)" && [ "$other" != "$hooks" ]; then
  git config --local --replace-all core.hooksPath "$hooks"
  if [ "$(git config --get core.hooksPath)" != "$hooks" ]; then
    echo "install-hooks: core.hooksPath is \"$other\", so this repo's hooks never run. Take that setting away, then run: pnpm run prepare" >&2
    exit 1
  fi
  echo "install-hooks: core.hooksPath was \"$other\". In this repo it is now $hooks, and only the hooks there run" >&2
fi
