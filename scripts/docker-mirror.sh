#!/bin/sh
# Has Docker on GitHub's runner pull from Google's mirror of Docker Hub, which doesn't limit how many
# images an address pulls, as Docker Hub does (DEV-28). The image's digest says that it is the same one.
# Docker asks Docker Hub itself for an image that the mirror doesn't hold.
set -eu
settings=${DOCKER_SETTINGS:-/etc/docker/daemon.json}
changed=$(mktemp)
if [ -s "$settings" ]; then cat "$settings"; else echo '{}'; fi |
  jq '."registry-mirrors" = ["https://mirror.gcr.io"]' > "$changed"
sudo mkdir -p "$(dirname "$settings")"
sudo cp "$changed" "$settings"
rm "$changed"
sudo systemctl restart docker
