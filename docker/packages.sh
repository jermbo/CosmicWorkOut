#!/bin/sh
# Adds or removes a package by changing package.json and package-lock.json only.
# It works on copies and writes them back at the end, so a failed run changes nothing.
set -eu

usage() {
	echo 'Usage: docker compose run --rm packages add|remove <package> [-D]' >&2
	exit 1
}

case "${1:-}" in
add) action=install ;;
remove) action=uninstall ;;
*) usage ;;
esac
shift
[ $# -gt 0 ] || usage

cd "$(mktemp -d)"
cp /project/package.json /project/package-lock.json /project/.npmrc .

# --package-lock-only downloads no package code. --min-release-age is in days.
npm "$action" "$@" --package-lock-only --ignore-scripts --save-exact --min-release-age=7 \
	--no-audit --no-fund

cat package.json >/project/package.json
cat package-lock.json >/project/package-lock.json
echo 'Done. Now run: docker compose up --build -d'
