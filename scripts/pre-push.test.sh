#!/bin/sh
# pnpm test:hooks: proves the pre-push hook refuses a push that updates or
# deletes main, master or develop, however the push was written, and a push
# that holds a v* tag, pushed or deleted (DEV-2). Either refuses the whole
# push. Every other branch and tag goes. Each case feeds the hook the lines
# git writes to its stdin. The last cases push with git itself, to a bare
# repository standing for GitHub.
set -eu
# The fixture's own git commands must not follow an inherited GIT_DIR.
# shellcheck disable=SC2046
unset $(git rev-parse --local-env-vars)
hook="$(cd "$(dirname "$0")/.." && pwd)/.githooks/pre-push"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

sha=1111111111111111111111111111111111111111
tag=2222222222222222222222222222222222222222
zero=0000000000000000000000000000000000000000
status=0
fail() {
  echo "pre-push.test: $1" >&2
  status=1
}

# Runs the hook on the given ref lines; its exit status is the hook's.
run_hook() { printf '%s\n' "$@" | sh "$hook" >/dev/null 2>&1; }
refuses() { ! run_hook "$@" || fail "the hook let through: $*"; }
takes() { run_hook "$@" || fail "the hook refused: $*"; }

refuses "refs/heads/feature/x $sha refs/heads/main $zero"
refuses "refs/heads/main $sha refs/heads/main $sha"
refuses "refs/heads/feature/x $sha refs/heads/master $sha"
refuses "refs/heads/feature/x $sha refs/heads/develop $zero"
refuses "(delete) $zero refs/heads/main $sha"
refuses "(delete) $zero refs/heads/develop $sha"
# A protected ref anywhere in the push refuses the whole push.
refuses "refs/heads/feature/x $sha refs/heads/feature/x $zero" "HEAD $sha refs/heads/main $sha"

# A branch named after a protected one is an ordinary branch.
takes "refs/heads/fix/main-menu $sha refs/heads/fix/main-menu $zero"

# Two branches and a deletion in one push all go.
other=3333333333333333333333333333333333333333
takes "refs/heads/a $sha refs/heads/a $zero" "refs/heads/b $other refs/heads/b $zero" \
  "(delete) $zero refs/heads/c $sha"

# A v* tag refuses the whole push, the branch with it, whichever comes first.
refuses "refs/tags/v1.0.0 $tag refs/tags/v1.0.0 $zero"
refuses "refs/heads/feature/x $sha refs/heads/feature/x $zero" "refs/tags/v1.0.1 $tag refs/tags/v1.0.1 $zero"
refuses "refs/tags/v1.0.0 $tag refs/tags/v1.0.0 $zero" "refs/heads/feature/x $sha refs/heads/feature/x $zero"

# Deleting a v* tag is refused too. A tag outside v* goes, pushed or deleted.
refuses "(delete) $zero refs/tags/v1.0.1 $tag"
takes "refs/tags/scratch $tag refs/tags/scratch $zero"
takes "(delete) $zero refs/tags/scratch $tag"

# git itself pushes, to a bare repository standing for GitHub, through the
# hook as core.hooksPath.
GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1
GIT_AUTHOR_NAME=test GIT_AUTHOR_EMAIL=test@example.invalid
GIT_COMMITTER_NAME=test GIT_COMMITTER_EMAIL=test@example.invalid
export GIT_CONFIG_GLOBAL GIT_CONFIG_NOSYSTEM GIT_AUTHOR_NAME GIT_AUTHOR_EMAIL GIT_COMMITTER_NAME GIT_COMMITTER_EMAIL
repo="$tmp/repo"
github="$tmp/github.git"
git -c init.defaultBranch=main init -q "$repo"
git init -q --bare "$github"
git -C "$repo" commit -q --allow-empty -m "chore: start"
git -C "$repo" tag -a -m "Release 1.0.0" v1.0.0
git -C "$repo" remote add origin "$github"
git -C "$repo" push -q origin main
git -C "$repo" commit -q --allow-empty -m "feat: a change"
# Pushes or deletes with the hook; its exit status is git's.
push() { git -C "$repo" -c core.hooksPath="$(dirname "$hook")" push origin "$@" >"$tmp/out" 2>&1; }
on_github() { git -C "$github" rev-parse -q --verify "$1"; }

before="$(on_github refs/heads/main)"
push main && fail "git pushed main through the hook"
push HEAD:main && fail "git pushed a branch to main through the hook"
[ "$(on_github refs/heads/main)" = "$before" ] || fail "main moved on GitHub"
grep -qF "open a pull request" "$tmp/out" || fail "the refusal does not say how a change reaches main: $(cat "$tmp/out")"

push HEAD:refs/heads/feature/x || fail "the hook refused an ordinary branch: $(cat "$tmp/out")"
on_github refs/heads/feature/x >/dev/null || fail "GitHub did not get the ordinary branch"

push v1.0.0 && fail "git pushed a release tag through the hook"
grep -qF "the tag v1.0.0 is refused" "$tmp/out" || fail "the refusal does not name the tag: $(cat "$tmp/out")"
on_github refs/tags/v1.0.0 >/dev/null && fail "GitHub got the release tag the hook refused"

# A release tag GitHub made can't be deleted from here.
git -C "$repo" push -q origin v1.0.0
push --delete v1.0.0 && fail "git deleted a release tag through the hook"
on_github refs/tags/v1.0.0 >/dev/null || fail "the release tag left GitHub through the hook"

[ "$status" -eq 0 ] && echo "pre-push.test: main, master, develop and v* tags are refused, pushed or deleted; every other branch and tag goes"
exit "$status"
