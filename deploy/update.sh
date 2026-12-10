#!/usr/bin/env bash
# Run as root on the deployment server. Build before switching the live release.
set -euo pipefail
base=/srv/sos-landing
repo="$base/repo"
git -C "$repo" pull --ff-only origin main
revision=$(git -C "$repo" rev-parse HEAD)
release="$base/releases/$(date -u +%Y%m%dT%H%M%SZ)-${revision:0:12}"
install -d -o sos -g sos "$release"
git -C "$repo" archive HEAD | tar -x -C "$release"
ln -s "$base/shared/.env.local" "$release/.env.local"
chown -R sos:sos "$release"
runuser -u sos -- bash -c 'cd "$1" && npm ci --no-audit --no-fund && npm run build' bash "$release"
previous=$(readlink -f "$base/current" || true)
ln -s "$release" "$base/current.next"
mv -Tf "$base/current.next" "$base/current"
systemctl restart sos-landing
for attempt in {1..30}; do
    if curl --fail --silent http://127.0.0.1:3000/ -o /dev/null; then
        echo "Deployed $revision"
        exit 0
    fi
    sleep 2
done
if [[ -n "$previous" && -d "$previous" ]]; then
    ln -s "$previous" "$base/current.rollback"
    mv -Tf "$base/current.rollback" "$base/current"
    systemctl restart sos-landing
fi
echo "Deployment health check failed; restored the previous release if available." >&2
exit 1
