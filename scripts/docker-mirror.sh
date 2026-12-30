#!/bin/sh
# Has Docker on GitHub's runner pull from Google's mirror of Docker Hub, which doesn't limit how many
# images an address pulls, as Docker Hub does (DEV-28). The image's digest says that it is the same one.
# Docker asks Docker Hub itself for an image that the mirror doesn't hold, and says nothing of it. So
# this ends by asking Docker which mirror it has, and fails without one.
set -eu
settings=${DOCKER_SETTINGS:-/etc/docker/daemon.json}
mirrors='."registry-mirrors" = ["https://mirror.gcr.io"]'
changed=$(mktemp)
if [ -s "$settings" ]; then jq "$mirrors" "$settings"; else jq -n "$mirrors"; fi > "$changed"
sudo mkdir -p "$(dirname "$settings")"
sudo cp "$changed" "$settings"
rm "$changed"
sudo systemctl restart docker
if ! docker info --format '{{json .RegistryConfig.Mirrors}}' | grep -F https://mirror.gcr.io; then
  echo "docker-mirror: Docker doesn't use the mirror" >&2
  exit 1
fi
