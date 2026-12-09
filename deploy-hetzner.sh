#!/usr/bin/env bash
# deploy-hetzner.sh - Deploy the static OKF course to Hetzner via SSH Docker

set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SERVICE_NAME="okf"
IMAGE_NAME="okf.ws"
IMAGE_TAG="${IMAGE_NAME}:$(date -u +%Y%m%d%H%M%S)"
CANDIDATE_NAME="okf-next"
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

docker build -t "${IMAGE_NAME}:latest" -t "${IMAGE_TAG}" .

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

echo -e "${BLUE}>>> Preparing zero-downtime swap...${NC}"
# Keep the old container running until the candidate is healthy. Both carry
# the same Traefik service so traffic can move without a stop/start gap.
docker rm -f "${CANDIDATE_NAME}" 2>/dev/null || true

DOCKER_ARGS=(
  -d
  --name "${CANDIDATE_NAME}"
  --restart unless-stopped
  --network traefik
  -l "traefik.enable=true"
  -l "traefik.http.routers.${SERVICE_NAME}.rule=Host(\`${TRAEFIK_HOST}\`)"
  -l "traefik.http.routers.${SERVICE_NAME}.service=${SERVICE_NAME}"
  -l "traefik.http.routers.${SERVICE_NAME}.entrypoints=websecure"
  -l "traefik.http.routers.${SERVICE_NAME}.tls.certresolver=letsencrypt"
  -l "traefik.http.services.${SERVICE_NAME}.loadbalancer.server.port=${INTERNAL_PORT}"
  "${IMAGE_TAG}"
)

echo -e "${BLUE}>>> Starting candidate ${CANDIDATE_NAME}...${NC}"
docker run "${DOCKER_ARGS[@]}"

wait_for_health() {
  local name="$1"
  local status="unknown"
  for _ in $(seq 1 30); do
    status="$(docker inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' "${name}" 2>/dev/null || echo missing)"
    if [[ "${status}" == "healthy" ]]; then
      echo "healthy"
      return 0
    fi
    if [[ "${status}" == "unhealthy" || "${status}" == "exited" ]]; then
      echo "${status}"
      return 1
    fi
    sleep 2
  done
  echo "${status}"
  return 1
}

echo -e "${BLUE}>>> Waiting for candidate to become healthy...${NC}"
STATUS="$(wait_for_health "${CANDIDATE_NAME}")" || {
  echo -e "${RED}>>> Candidate is ${STATUS}. Old container is still serving.${NC}"
  docker logs --tail 50 "${CANDIDATE_NAME}" || true
  docker rm -f "${CANDIDATE_NAME}" 2>/dev/null || true
  exit 1
}
echo -e "${GREEN}>>> Candidate is healthy.${NC}"

echo -e "${BLUE}>>> Verifying routing through Traefik...${NC}"
if docker run --rm --network traefik curlimages/curl:8.11.0 \
  -fsS --max-time 10 -H "Host: ${TRAEFIK_HOST}" http://traefik/ -o /dev/null; then
  echo -e "${GREEN}>>> Traefik routes ${TRAEFIK_HOST}.${NC}"
else
  echo -e "${RED}>>> Traefik check failed. Rolling back to the old container.${NC}"
  docker rm -f "${CANDIDATE_NAME}" 2>/dev/null || true
  exit 1
fi

echo -e "${BLUE}>>> Removing old ${SERVICE_NAME} and promoting candidate...${NC}"
docker rm -f "${SERVICE_NAME}" 2>/dev/null || true
docker rename "${CANDIDATE_NAME}" "${SERVICE_NAME}"

echo -e "${BLUE}>>> Public HTTPS check...${NC}"
PUBLIC_OK="no"
for _ in $(seq 1 15); do
  if curl -fsS --max-time 10 "https://${TRAEFIK_HOST}/" -o /dev/null; then
    PUBLIC_OK="yes"
    break
  fi
  sleep 2
done
if [[ "${PUBLIC_OK}" != "yes" ]]; then
  echo -e "${YELLOW}>>> Public HTTPS check failed or was slow. The container is live; check Cloudflare/DNS.${NC}"
fi

echo -e "${GREEN}>>> ${SERVICE_NAME} deployed.${NC}"
echo -e "${GREEN}>>> Public URL: https://${TRAEFIK_HOST}${NC}"
echo -e "${YELLOW}>>> HTTPS works once ${TRAEFIK_HOST} points to ${ORIGIN_LABEL} in DNS.${NC}"
echo -e "${BLUE}>>> Cleaning up temporary docker images and builder cache on Hetzner...${NC}"
docker image prune -f
docker builder prune -f
