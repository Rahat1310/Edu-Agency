#!/usr/bin/env bash
set -Eeuo pipefail
umask 022

app_dir=$(cd -- "$1" && pwd -P)
release_id=$2
commit_sha=$3
site_url=$4
origin_ip=$5

if [[ ! $commit_sha =~ ^[0-9a-f]{40}$ || ! $release_id =~ ^[0-9a-f]{40}-[0-9]+-[0-9]+$ || $release_id != "$commit_sha-"* ]]; then
  echo "Invalid release identifier." >&2
  exit 1
fi
if [[ ! $site_url =~ ^https://([a-zA-Z0-9.-]+)$ ]]; then
  echo "The release check requires an HTTPS site URL without a path." >&2
  exit 1
fi
site_host=${BASH_REMATCH[1]}

archive="$app_dir/.deployment/$release_id.tar.gz"
releases="$app_dir/.deployment/releases"
installed="$releases/$release_id"
active="$app_dir/release"
link="$app_dir/.release-link-$release_id"
restart="$app_dir/tmp/restart.txt"

if [[ ! -f "$app_dir/app.js" || ! -f "$active/server.js" || ! -f "$archive" || -e "$installed" ]]; then
  echo "The cPanel application, previous release, or uploaded archive is unavailable." >&2
  exit 1
fi
mkdir -p -- "$releases" "$app_dir/tmp"
staging=$(mktemp -d "$releases/.incoming.XXXXXXXX")
previous=
switch_started=0

point_release() {
  ln -s -- "$1" "$link"
  mv -Tf -- "$link" "$active"
}

cleanup() {
  local status=$?
  trap - EXIT
  rm -f -- "$link" "$archive"
  if (( status != 0 && switch_started == 1 )) && [[ -d "$previous" ]]; then
    if point_release "$previous" &&
      mv -Tf -- "$staging/app.previous.js" "$app_dir/app.js" &&
      touch -- "$restart"; then
      echo "Restored the previous release after the deployment failed." >&2
    else
      echo "Rollback failed. Check the release link in the cPanel app directory." >&2
    fi
  fi
  rm -rf -- "$staging"
  exit "$status"
}
trap cleanup EXIT

tar -xzf "$archive" -C "$staging" --no-same-owner --no-same-permissions
if [[ ! -f "$staging/app.js" || ! -f "$staging/release/server.js" || ! -d "$staging/release/.next/static" ||
      ! -f "$staging/release/public/cpanel-release.csv" ||
      $(<"$staging/release/public/cpanel-release.csv") != "$commit_sha" ]]; then
  echo "The archive does not contain the expected standalone release." >&2
  exit 1
fi
cp -p -- "$app_dir/app.js" "$staging/app.previous.js"
mv -T -- "$staging/release" "$installed"

if [[ -L "$active" ]]; then
  previous=$(readlink -f -- "$active")
  switch_started=1
else
  previous="$releases/manual-before-$release_id"
  mv -T -- "$active" "$previous"
  switch_started=1
fi
point_release "$installed"
mv -Tf -- "$staging/app.js" "$app_dir/app.js"
touch -- "$restart"

origin=(--silent --show-error --fail --http1.1 --max-time 8 --resolve "$site_host:443:$origin_ip")
for attempt in {1..12}; do
  if deployed=$(curl "${origin[@]}" "$site_url/cpanel-release.csv?run=$release_id" 2>/dev/null) &&
    [[ "$deployed" == "$commit_sha" ]] &&
    [[ $(curl "${origin[@]}" -o /dev/null -w '%{http_code}' "$site_url/consultation" 2>/dev/null) == "200" ]]; then
    switch_started=0
    echo "cPanel is serving commit $commit_sha."
    for old in "$releases"/*; do
      name=${old##*/}
      if [[ $name =~ ^[0-9a-f]{40}-[0-9]+-[0-9]+$ && "$old" != "$installed" && "$old" != "$previous" && -d "$old" && ! -L "$old" ]]; then
        rm -rf -- "$old"
      fi
    done
    exit 0
  fi
  sleep 3
done

echo "The new release failed its HTTPS check." >&2
exit 1
