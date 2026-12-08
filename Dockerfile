FROM nginx:1.27-alpine

# Static OKF course site. The build context is the repository root.
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY . /usr/share/nginx/html

# Remove files that should never be served, even if .dockerignore changes.
RUN rm -rf /usr/share/nginx/html/.git /usr/share/nginx/html/.github

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1
