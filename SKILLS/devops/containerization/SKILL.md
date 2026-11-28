---
name: containerization
description: >-
  Covers Dockerfile and Docker Compose best practices: multi-stage builds, non-root
  users, pinned versions, .dockerignore, health checks, named volumes, and running
  commands inside containers. Activate when containerizing apps or working in Docker.
---

# Containerization

## Purpose
Produce small, secure, reproducible container images and local development stacks that match production closely, while ensuring tests, migrations, and linters run cleanly inside the containerized runtime.

## When to Use
- Writing or optimizing a `Dockerfile` or `compose.yaml` (`docker-compose.yml`).
- Setting up local dev/test parity with databases, caches, or queues.
- Executing migrations, tests, or CLI tools inside a running container (`docker exec`).
- Hardening container security and image build speed.

## Inputs / Prerequisites
- Application runtime requirements, build steps, and external dependencies (DB, Redis, queue worker).
- Port bindings, health check endpoints, and persistence requirements.

## Procedure
1. **Pin base image versions** (`node:22.11-alpine`, `php:8.3-fpm-alpine`, `python:3.12-slim`) — never use `:latest`.
2. **Write a strict `.dockerignore`** before building so `.git`, `.env`, `node_modules`, `vendor`, logs, and local DB dumps never enter the build context.
3. **Use multi-stage builds** to separate compile/build toolchains (`composer`, `npm run build`, compilers) from the slim final runtime image.
4. **Order Dockerfile instructions for layer caching:** copy lockfiles and install dependencies *before* copying application source code.
5. **Run as an explicit non-root user** (`USER appuser`) in production images; never run web workers as `root` unless a specific entrypoint step drops privileges cleanly.
6. **Configure `HEALTHCHECK` and `compose.yaml` service readiness** (`depends_on` with `condition: service_healthy`) so app containers wait until databases/caches accept connections.
7. **Persist stateful data in named volumes** (`db-data:/var/lib/postgresql/data`), never inside ephemeral container layers.
8. **Run app commands inside the target container** (`docker compose exec app ...` or `docker exec <container> ...`) so PHP/Node/Python versions, extensions, and DB networking match reality.

## Checklist
- [ ] Base images use explicit pinned versions (no `:latest`).
- [ ] `.dockerignore` excludes `.git`, `.env*`, secrets, dependencies, and build caches.
- [ ] Multi-stage `Dockerfile` excludes build tools and dev dependencies from the final production stage.
- [ ] Production container runs as a non-root user.
- [ ] Every service in `compose.yaml` defines a `healthcheck` and stateful services use named volumes.
- [ ] Zero secrets or `.env` files are baked into the container image (`COPY` / `ENV`).
- [ ] Migrations, tests, and linters execute cleanly inside the running container.
- [ ] The work meets the [Definition of Done](../../_shared/definition-of-done.md).

## Do / Don't
| Do | Don't |
|---|---|
| Pin image tags (`postgres:16.4-alpine`) | Use `FROM node:latest` or `FROM postgres:latest` |
| Copy `package*.json` -> `npm ci` -> copy source | `COPY . .` first (busts dependency cache on every edit) |
| Run container process as non-root `USER` | Run production web processes as `root` |
| Inject config/secrets at runtime (`env_file` / secret mount) | Bake `.env` or API keys into `Dockerfile` layers |
| Use `docker compose exec` to run migrations & tests | Run host PHP/Node against incompatible local DB ports |

## Examples

**Example (Node.js — Multi-stage non-root `Dockerfile`):**
```dockerfile
FROM node:22.11-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:22.11-alpine AS runner
WORKDIR /app
RUN addgroup -S app && adduser -S app -G app
COPY --from=builder --chown=app:app /app/node_modules ./node_modules
COPY --from=builder --chown=app:app /app/dist ./dist
COPY --from=builder --chown=app:app /app/package.json ./
USER app
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=3s CMD wget -qO- http://127.0.0.1:3000/health || exit 1
CMD ["node", "dist/server.js"]
```

**Example (Docker Compose + PHP/Laravel exec usage):**
```yaml
services:
  app:
    build: .
    depends_on:
      db: { condition: service_healthy }
  db:
    image: mysql:8.0.39
    environment:
      MYSQL_DATABASE: app
      MYSQL_USER: app
      MYSQL_PASSWORD: secret
      MYSQL_ROOT_PASSWORD: rootsecret
    volumes: [db_data:/var/lib/mysql]
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
      interval: 5s
      retries: 10
volumes:
  db_data:
```
```bash
# Run migrations and tests inside the container runtime
docker compose exec app php artisan migrate
docker compose exec app ./vendor/bin/pest
```

## Anti-Patterns & Red Flags
- **Baking `.env` into Image:** `COPY .env .` leaves credentials permanently extractable via `docker history`.
- **Running `apt-get upgrade` Without Cleanup:** bloats image size by hundreds of MBs and introduces non-reproducible builds.
- **Missing `.dockerignore`:** accidentally sending `node_modules/` (GBs) and `.git/` into every build.
- **No Health Checks on DB/Redis:** app crashes in a restart loop at boot before DB finishes initializing.

## Related Skills
- [CI/CD Pipelines](../ci-cd-pipelines/SKILL.md)
- [Environments & Deployment](../environments-deployment/SKILL.md)
- [Validation Gate](../../robustness-quality/validation-gate/SKILL.md)
- [Secrets & Config Management](../../security-auth/secrets-config-management/SKILL.md)
- [Definition of Done](../../_shared/definition-of-done.md)
