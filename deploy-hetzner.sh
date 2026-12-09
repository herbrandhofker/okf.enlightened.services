#!/usr/bin/env bash
# deploy-hetzner.sh - Deploy the static OKF course to Hetzner via SSH Docker

set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SERVICE_NAME="okf"
IMAGE_NAME="okf.ws"
TRAEFIK_HOST="okf.enlightened.services"
INTERNAL_PORT=80

# Read the Hetzner origin from the local SSH config instead of hardcoding
# the server IP in this (public) repository.
ORIGIN_IP="$(ssh -G hetzner 2>/dev/null | awk 'tolower($1)=="hostname"{print $2; exit}')"
ORIGIN_LABEL="${ORIGIN_IP:-the Hetzner server}"

GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[0;33m'
NC='\033[0m'

echo -e "${BLUE}>>> Running preflight checks...${NC}"
cd "$APP_DIR"
python3 references/scripts/validate.py .
python3 references/scripts/check_site.py

echo -e "${BLUE}>>> Building ${IMAGE_NAME} for Hetzner...${NC}"

export DOCKER_HOST=ssh://hetzner

docker build -t "${IMAGE_NAME}:latest" .

echo -e "${BLUE}>>> DNS check for ${TRAEFIK_HOST}...${NC}"
RESOLVED=""
if command -v getent >/dev/null 2>&1; then
  RESOLVED="$(getent ahostsv4 "${TRAEFIK_HOST}" | awk 'NR==1{print $1}')" || true
fi
if [[ -z "${RESOLVED}" ]]; then
  echo -e "${YELLOW}>>> ${TRAEFIK_HOST} does not resolve yet. Add a DNS A record to ${ORIGIN_LABEL}.${NC}"
elif [[ -n "${ORIGIN_IP}" && "${RESOLVED}" != "${ORIGIN_IP}" ]]; then
  echo -e "${YELLOW}>>> ${TRAEFIK_HOST} currently resolves to ${RESOLVED} (not ${ORIGIN_IP}).${NC}"
  echo -e "${YELLOW}>>> If Cloudflare proxies the record, point its origin to ${ORIGIN_IP}.${NC}"
fi

echo -e "${BLUE}>>> Stopping old container if running...${NC}"
docker rm -f "${SERVICE_NAME}" 2>/dev/null || true

DOCKER_ARGS=(
  -d
  --name "${SERVICE_NAME}"
  --restart unless-stopped
  --network traefik
  -l "traefik.enable=true"
  -l "traefik.http.routers.${SERVICE_NAME}.rule=Host(\`${TRAEFIK_HOST}\`)"
  -l "traefik.http.routers.${SERVICE_NAME}.entrypoints=websecure"
  -l "traefik.http.routers.${SERVICE_NAME}.tls.certresolver=letsencrypt"
  -l "traefik.http.services.${SERVICE_NAME}.loadbalancer.server.port=${INTERNAL_PORT}"
  "${IMAGE_NAME}:latest"
)

echo -e "${BLUE}>>> Starting ${SERVICE_NAME} on Hetzner...${NC}"
docker run "${DOCKER_ARGS[@]}"

echo -e "${BLUE}>>> Waiting for ${SERVICE_NAME} to become healthy...${NC}"
MAX_RETRIES=30
RETRY=0
STATUS="unknown"

while [[ $RETRY -lt $MAX_RETRIES ]]; do
  STATUS="$(docker inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' "${SERVICE_NAME}" 2>/dev/null || echo missing)"
  if [[ "${STATUS}" == "healthy" ]]; then
    break
  fi
  if [[ "${STATUS}" == "unhealthy" || "${STATUS}" == "exited" ]]; then
    echo -e "${RED}>>> Container is ${STATUS}. Recent logs:${NC}"
    docker logs --tail 50 "${SERVICE_NAME}" || true
    exit 1
  fi
  RETRY=$((RETRY + 1))
  sleep 2
done

if [[ "${STATUS}" != "healthy" ]]; then
  echo -e "${RED}>>> ${SERVICE_NAME} did not become healthy (status: ${STATUS}).${NC}"
  echo -e "${RED}>>> Check logs: DOCKER_HOST=ssh://hetzner docker logs ${SERVICE_NAME}${NC}"
  exit 1
fi

echo -e "${BLUE}>>> Verifying routing through Traefik...${NC}"
if docker run --rm --network traefik curlimages/curl:8.11.0 \
  -fsS --max-time 10 -H "Host: ${TRAEFIK_HOST}" http://traefik/ -o /dev/null; then
  echo -e "${GREEN}>>> Traefik routes ${TRAEFIK_HOST} to ${SERVICE_NAME}.${NC}"
else
  echo -e "${YELLOW}>>> Container is healthy, but the Traefik check failed. Check the router labels.${NC}"
  exit 1
fi

echo -e "${GREEN}>>> ${SERVICE_NAME} deployed.${NC}"
echo -e "${GREEN}>>> Public URL: https://${TRAEFIK_HOST}${NC}"
echo -e "${YELLOW}>>> HTTPS works once ${TRAEFIK_HOST} points to ${ORIGIN_LABEL} in DNS.${NC}"
echo -e "${BLUE}>>> Cleaning up temporary docker images and builder cache on Hetzner...${NC}"
docker image prune -f
docker builder prune -f
