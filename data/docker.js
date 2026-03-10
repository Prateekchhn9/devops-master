// ═══════════════════════════════════════════════════════
// DOCKER.JS — 60 verified cards, Beginner → Expert
// ═══════════════════════════════════════════════════════

const DOCKER_CARDS = [

  // ── BASICS (difficulty 1) ────────────────────────────
  {
    id:'dk-001', topic:'docker', category:'Basics', difficulty:1, isInterview:true,
    q:'What is the difference between a Docker image and a container?',
    a:'Image = read-only blueprint/template.\nContainer = running (or stopped) instance of an image.',
    explanation:'An **image** is a static, layered filesystem snapshot built from a `Dockerfile`. It is immutable — you never modify an image directly. A **container** is a live process created from an image. You can create many containers from the same image, each isolated. Think of image as a class and container as an object instance.',
    example:`docker pull nginx              # pulls image
docker run -d nginx            # creates + starts container
docker ps                      # list running containers
docker images                  # list local images`,
    interviewTip:'Classic first Docker question. Emphasise: images are immutable and layered; containers are ephemeral and stateful at runtime. Mention copy-on-write: containers add a thin writable layer on top of the image.'
  },
  {
    id:'dk-002', topic:'docker', category:'Basics', difficulty:1, isInterview:false,
    q:'What is a Dockerfile?',
    a:'A text file with instructions to build a Docker image layer by layer.',
    explanation:'Each instruction in a `Dockerfile` (`FROM`, `RUN`, `COPY`, `CMD`, etc.) creates a new **read-only layer** in the image. Layers are cached — if a layer hasn\'t changed, Docker reuses the cached version, making rebuilds fast. The order of instructions matters for cache efficiency.',
    example:`FROM ubuntu:22.04          # base image
RUN apt-get update && \\
    apt-get install -y python3  # cached layer
COPY app.py /app/app.py        # new layer
CMD ["python3", "/app/app.py"] # default command`,
  },
  {
    id:'dk-003', topic:'docker', category:'Basics', difficulty:1, isInterview:false,
    q:'How do you build a Docker image from a Dockerfile?',
    a:'docker build -t imagename:tag .\n(The dot is the build context — current directory)',
    explanation:'`docker build` reads the `Dockerfile` and builds each layer. `-t` tags the image with a name and optional tag (defaults to `latest`). The **build context** (the `.`) is the directory sent to the Docker daemon — keep it small using `.dockerignore`. `-f` specifies an alternate Dockerfile path.',
    example:`docker build -t myapp:1.0 .
docker build -t myapp:latest -f Dockerfile.prod .
# View layers built:
docker history myapp:1.0`,
  },
  {
    id:'dk-004', topic:'docker', category:'Basics', difficulty:1, isInterview:true,
    q:'What does `docker run -d -p 8080:80 nginx` do?',
    a:'-d = detached (background)\n-p 8080:80 = map host port 8080 → container port 80',
    explanation:'`docker run` creates and starts a container. `-d` runs it in the background so you get your terminal back. `-p hostPort:containerPort` publishes a port — traffic to port 8080 on your machine is forwarded to port 80 inside the container. Without `-p`, the container\'s port is not reachable from outside.',
    example:`docker run -d -p 8080:80 nginx
# Now visit http://localhost:8080

docker run -d -p 3000:3000 -e NODE_ENV=prod myapp:1.0
# -e sets environment variables`,
    interviewTip:'Interviewers often extend this: "What if you run two containers both with -p 8080:80?" Answer: it fails — two processes can\'t bind the same host port.'
  },
  {
    id:'dk-005', topic:'docker', category:'Basics', difficulty:1, isInterview:false,
    q:'How do you list running containers? How do you list all containers including stopped ones?',
    a:'docker ps          → running only\ndocker ps -a       → all containers',
    explanation:'`docker ps` shows: container ID, image, command, created time, status, ports, name. Add `-q` to get only IDs (useful in scripts: `docker stop $(docker ps -q)`). `--filter` can narrow results: `docker ps --filter status=exited`.',
    example:`docker ps
docker ps -a
docker ps -q           # IDs only
docker ps --filter "name=web"
docker stop $(docker ps -q)  # stop all running`,
  },
  {
    id:'dk-006', topic:'docker', category:'Basics', difficulty:1, isInterview:false,
    q:'How do you get a shell inside a running container?',
    a:'docker exec -it containerID bash\n(use sh if bash is not available)',
    explanation:'`docker exec` runs a command inside an already-running container. `-i` = interactive (keep stdin open), `-t` = allocate pseudo-TTY (gives you a terminal). Together `-it` gives you an interactive shell. This does not start a new container — it joins the existing one\'s namespace.',
    example:`docker exec -it my_container bash
docker exec -it my_container sh      # Alpine/minimal images
docker exec my_container cat /etc/hosts  # non-interactive`,
  },

  // ── IMAGES (difficulty 2) ───────────────────────────
  {
    id:'dk-007', topic:'docker', category:'Images', difficulty:2, isInterview:true,
    q:'What is a multi-stage Docker build and why use it?',
    a:'Multiple FROM stages in one Dockerfile; only the final stage is in the output image. Dramatically reduces image size.',
    explanation:'In a multi-stage build, you use one stage (e.g. a full Go/Java/Node compiler) to build the application, then `COPY --from=build` only the compiled binary into a minimal final image. The build tools, source code, and intermediate files never appear in the final image. A Go app can go from 800MB (with compiler) to 10MB (just the binary in scratch/alpine).',
    example:`# Stage 1: Build
FROM golang:1.21 AS builder
WORKDIR /app
COPY . .
RUN go build -o server .

# Stage 2: Final (tiny!)
FROM alpine:3.19
COPY --from=builder /app/server /server
EXPOSE 8080
CMD ["/server"]`,
    interviewTip:'This shows you understand production image hygiene. Mention: smaller images = faster pull, smaller attack surface, less CVEs. Also mention `.dockerignore` as complementary.'
  },
  {
    id:'dk-008', topic:'docker', category:'Images', difficulty:2, isInterview:false,
    q:'What is `.dockerignore` and why is it important?',
    a:'A file listing paths to exclude from the build context sent to the Docker daemon.',
    explanation:'When you run `docker build`, Docker sends the entire build context directory to the daemon. Without `.dockerignore`, this includes `node_modules`, `.git`, test files, logs — all unnecessary and potentially huge. This slows builds and may leak sensitive files. `.dockerignore` works like `.gitignore`.',
    example:`# .dockerignore
node_modules
.git
*.log
.env
tests/
coverage/
*.test.js`,
  },
  {
    id:'dk-009', topic:'docker', category:'Images', difficulty:2, isInterview:true,
    q:'What is Docker layer caching and how do you optimise for it?',
    a:'Each Dockerfile instruction is cached. Put rarely-changing layers first (deps install before COPY app code).',
    explanation:'Docker caches each layer. If a layer\'s instruction and all previous layers are unchanged, the cache is reused. **Key optimisation**: copy `package.json` and run `npm install` BEFORE copying all source code. That way, `npm install` is only re-run when `package.json` changes, not every time you edit a source file.',
    example:`# WRONG — cache busted on any source change:
COPY . .
RUN npm install

# CORRECT — install deps cached separately:
COPY package*.json ./
RUN npm install        # cached until package.json changes
COPY . .               # only source copy re-runs`,
    interviewTip:'This is a very common optimisation question. Also mention: `RUN` combining multiple commands with `&&` to avoid extra layers, and using `--no-install-recommends` in apt.'
  },
  {
    id:'dk-010', topic:'docker', category:'Images', difficulty:2, isInterview:false,
    q:'What is the difference between `CMD` and `ENTRYPOINT` in a Dockerfile?',
    a:'ENTRYPOINT = fixed executable (always runs).\nCMD = default arguments (easily overridden at runtime).',
    explanation:'`CMD` sets the default command run when no command is passed to `docker run`. It is easily overridden: `docker run myimage ls` replaces CMD. `ENTRYPOINT` makes the container behave like an executable — it always runs. CMD then becomes default arguments to ENTRYPOINT. Use `exec` form (`["cmd","arg"]`) not shell form to get proper signal handling.',
    example:`# CMD only (easily overridden):
CMD ["nginx", "-g", "daemon off;"]

# ENTRYPOINT + CMD (best practice for CLIs):
ENTRYPOINT ["python3", "app.py"]
CMD ["--port", "8080"]   # default args
# docker run myimage --port 9000  ← overrides CMD only`,
  },
  {
    id:'dk-011', topic:'docker', category:'Images', difficulty:2, isInterview:false,
    q:'What is the difference between `COPY` and `ADD` in a Dockerfile?',
    a:'COPY: simple file copy. ADD: also handles URLs and auto-extracts tar archives. Prefer COPY.',
    explanation:'`COPY` is explicit and predictable — it only copies files from the build context. `ADD` has extra magic: it can download files from URLs and auto-extract `.tar.gz` archives. This hidden behaviour makes Dockerfiles harder to reason about. Best practice: always use `COPY` unless you specifically need `ADD`\'s tar extraction.',
    example:`# Prefer this:
COPY config.yaml /app/config.yaml
COPY ./src /app/src

# Only use ADD when you need auto-extraction:
ADD archive.tar.gz /app/  # extracts automatically`,
  },

  // ── VOLUMES & NETWORKING (difficulty 2) ─────────────
  {
    id:'dk-012', topic:'docker', category:'Volumes', difficulty:2, isInterview:true,
    q:'What are Docker volumes and why are they needed?',
    a:'Volumes persist data outside the container lifecycle. Container filesystems are ephemeral — deleted with the container.',
    explanation:'Containers are stateless by design. When a container is removed, all data written to its filesystem is lost. **Volumes** are Docker-managed storage that exist independently of containers. **Bind mounts** link a host directory into the container. Volumes are preferred for production (managed, no host path issues, work across OS).',
    example:`# Named volume (preferred for production):
docker run -d -v mydata:/var/lib/mysql mysql

# Bind mount (good for dev — live reload):
docker run -d -v $(pwd):/app node npm start

# List volumes:
docker volume ls
docker volume inspect mydata`,
    interviewTip:'Common follow-up: "What\'s the difference between a volume and a bind mount?" Volume = Docker manages the storage location. Bind mount = you specify a host path. Also: tmpfs mounts store data in memory only.'
  },
  {
    id:'dk-013', topic:'docker', category:'Networking', difficulty:2, isInterview:true,
    q:'What Docker network types exist and when do you use each?',
    a:'bridge (default, isolated), host (shares host network), none (no network), overlay (multi-host/Swarm)',
    explanation:'**bridge**: Default. Containers get their own network namespace, communicate via virtual bridge. Containers on the same bridge network reach each other by name (custom bridges only). **host**: Container shares the host\'s network stack — maximum performance, no port mapping needed, less isolation. **overlay**: For Docker Swarm or multi-host networking. **none**: Complete network isolation.',
    example:`# Default bridge (use container IP or -p to access):
docker run -d --name web nginx

# Custom bridge (DNS by name!):
docker network create mynet
docker run -d --network mynet --name web nginx
docker run -it --network mynet alpine curl http://web

# Host network:
docker run -d --network host nginx`,
    interviewTip:'Emphasise: containers on a **custom** bridge network can resolve each other by container name. Containers on the default bridge cannot.'
  },

  // ── DOCKER COMPOSE (difficulty 2–3) ─────────────────
  {
    id:'dk-014', topic:'docker', category:'Compose', difficulty:2, isInterview:true,
    q:'What is Docker Compose and what problem does it solve?',
    a:'Tool to define and run multi-container applications using a YAML file. Replaces running multiple `docker run` commands.',
    explanation:'Real applications have multiple services: web server, database, cache, queue. Managing these with individual `docker run` commands is complex. `docker-compose.yml` declares all services, their images, ports, volumes, networks, and dependencies. `docker compose up` starts everything. `docker compose down` tears it all down.',
    example:`# docker-compose.yml
version: '3.9'
services:
  web:
    build: .
    ports: ["3000:3000"]
    depends_on: [db, redis]
    environment:
      DB_URL: postgres://db/mydb
  db:
    image: postgres:15
    volumes: [pgdata:/var/lib/postgresql/data]
  redis:
    image: redis:7-alpine
volumes:
  pgdata:`,
    interviewTip:'Interviewers look for: `depends_on` (startup order — doesn\'t wait for ready state), `healthcheck`, named volumes vs bind mounts, `.env` file support, `docker compose up --build` to force rebuild.'
  },
  {
    id:'dk-015', topic:'docker', category:'Compose', difficulty:2, isInterview:false,
    q:'What is the difference between `docker compose up` and `docker compose up --build`?',
    a:'`up` starts services (using cached images).\n`up --build` rebuilds images before starting.',
    explanation:'By default, `docker compose up` uses existing built images if they exist. If you\'ve modified your `Dockerfile` or application code, the old image is stale. `--build` forces a rebuild. Use `--build` in CI/CD pipelines and after code changes. In development, bind mounts (volumes) often make rebuild unnecessary.',
    example:`docker compose up                # start, use cached images
docker compose up --build        # rebuild then start
docker compose up -d             # detached mode
docker compose up --force-recreate  # recreate containers even if unchanged`,
  },
  {
    id:'dk-016', topic:'docker', category:'Compose', difficulty:3, isInterview:false,
    q:'How do you scale a service in Docker Compose?',
    a:'docker compose up --scale web=3\n(Or deploy.replicas in the YAML for Swarm)',
    explanation:'`--scale` runs multiple instances of a service. The service must **not** have a fixed host port (use only container port). Add a load balancer (nginx or Traefik) in front. For production scaling, Docker Swarm or Kubernetes is more appropriate than Compose scaling.',
    example:`# No fixed host port (let Docker assign):
services:
  web:
    build: .
    expose: [3000]  # not ports: - "3000:3000"

# Scale to 3 instances:
docker compose up --scale web=3 -d`,
  },

  // ── REGISTRIES (difficulty 2) ────────────────────────
  {
    id:'dk-017', topic:'docker', category:'Registry', difficulty:2, isInterview:false,
    q:'How do you push an image to Docker Hub?',
    a:`docker login
docker tag myapp:1.0 username/myapp:1.0
docker push username/myapp:1.0`,
    explanation:'You must tag the image with your Docker Hub username before pushing. The format is `username/reponame:tag`. For private registries (AWS ECR, GCR, etc.) the tag starts with the registry URL: `123.dkr.ecr.us-east-1.amazonaws.com/myapp:1.0`. Always tag specific versions — never rely solely on `latest` in production.',
    example:`docker login
docker tag myapp:v2.1 alice/myapp:v2.1
docker tag myapp:v2.1 alice/myapp:latest
docker push alice/myapp:v2.1
docker push alice/myapp:latest`,
  },

  // ── RUNTIME & RESOURCES (difficulty 3) ──────────────
  {
    id:'dk-018', topic:'docker', category:'Runtime', difficulty:3, isInterview:true,
    q:'How do you limit CPU and memory for a Docker container?',
    a:`docker run --memory="512m" --cpus="1.5" myapp`,
    explanation:'Without limits, a container can consume all host resources and starve other containers. `--memory` sets a hard limit (container is OOM-killed if exceeded). `--cpus` sets CPU shares (1.5 = 1.5 CPU cores). In production, **always set resource limits**. In Kubernetes, this maps to `resources.limits` in pod spec.',
    example:`docker run -d \\
  --memory="512m" \\
  --memory-swap="512m" \\   # disable swap
  --cpus="1.0" \\
  --name=app myapp:1.0

# Inspect resource usage live:
docker stats`,
    interviewTip:'Follow-up: "What happens if a container exceeds its memory limit?" — It gets OOM (Out Of Memory) killed by the kernel. The container restarts if `--restart=always` is set.'
  },
  {
    id:'dk-019', topic:'docker', category:'Runtime', difficulty:3, isInterview:false,
    q:'What are the Docker container restart policies?',
    a:'no (default), always, on-failure, unless-stopped',
    explanation:'**no**: Container never restarts. **on-failure**: Restart only if exit code ≠ 0 (crash). **always**: Always restart — even on Docker daemon restart. **unless-stopped**: Like always, but won\'t restart if you manually stopped it. Use `on-failure` for services that should recover from crashes but respect intentional stops.',
    example:`docker run -d --restart=on-failure:5 myapp  # max 5 retries
docker run -d --restart=always nginx        # always restart
docker run -d --restart=unless-stopped api  # production`,
  },
  {
    id:'dk-020', topic:'docker', category:'Runtime', difficulty:3, isInterview:false,
    q:'What is a Docker healthcheck and how do you define one?',
    a:'A command Docker runs periodically to check if the container is healthy. Defined in Dockerfile or `docker run`.',
    explanation:'Without a healthcheck, Docker only knows if the process is running — not if the application is ready to serve traffic. A healthcheck defines a command, interval, timeout, and retries. Statuses: starting → healthy → unhealthy. Compose `depends_on.condition: service_healthy` waits for health.',
    example:`# In Dockerfile:
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \\
  CMD curl -f http://localhost/health || exit 1

# In docker-compose.yml:
healthcheck:
  test: ["CMD", "curl", "-f", "http://localhost/health"]
  interval: 30s
  timeout: 5s
  retries: 3
  start_period: 10s`,
  },

  // ── SECURITY (difficulty 3–4) ────────────────────────
  {
    id:'dk-021', topic:'docker', category:'Security', difficulty:3, isInterview:true,
    q:'What security risks exist with running containers as root?',
    a:'If container is root, a breakout gives attacker host root. Always use USER instruction to run as non-root.',
    explanation:'By default, processes inside containers run as root (UID 0). If an attacker exploits a vulnerability and escapes the container namespace, they have root on the host. Best practice: use `USER` in Dockerfile to run as a non-root user. Also: `--read-only` filesystem, drop capabilities, use seccomp profiles.',
    example:`# Dockerfile best practice:
FROM node:20-alpine
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
WORKDIR /app
COPY --chown=appuser:appgroup . .
USER appuser   # ← run as non-root
CMD ["node", "server.js"]

# Runtime:
docker run --user 1000:1000 myapp`,
    interviewTip:'Strong security answer covers: USER in Dockerfile, --cap-drop ALL --cap-add only needed, --read-only, no --privileged in production, scan images with Trivy/Snyk.'
  },
  {
    id:'dk-022', topic:'docker', category:'Security', difficulty:3, isInterview:false,
    q:'What does `--privileged` flag do and why is it dangerous?',
    a:'Gives container full access to all host devices and capabilities. Effectively removes container isolation.',
    explanation:'`--privileged` bypasses most container security — the container gets all Linux capabilities and access to all host devices. It\'s the equivalent of running as root on the host. Only use for legitimate needs like Docker-in-Docker or accessing specific hardware. For CI/CD pipelines, use alternatives like Kaniko or BuildKit.',
    example:`# DANGEROUS - avoid in production:
docker run --privileged myapp

# Better: only add specific capabilities needed:
docker run --cap-add NET_ADMIN myapp    # networking
docker run --cap-add SYS_PTRACE myapp  # debugging`,
  },
  {
    id:'dk-023', topic:'docker', category:'Security', difficulty:4, isInterview:true,
    q:'How do you scan Docker images for vulnerabilities?',
    a:'docker scout, trivy, or snyk. Scan in CI pipeline to catch CVEs before deployment.',
    explanation:'Image vulnerability scanning checks all OS packages and language dependencies against CVE databases. **Trivy** (Aqua Security, free) is most popular: `trivy image myapp:1.0`. **Docker Scout** is built into Docker Desktop. **Snyk** integrates with GitHub. Integrate scanning in CI — fail the build if critical CVEs are found.',
    example:`# Trivy (most common in CI):
trivy image myapp:1.0
trivy image --severity HIGH,CRITICAL nginx:latest

# Docker Scout:
docker scout cves myapp:1.0

# GitHub Actions:
- uses: aquasecurity/trivy-action@master
  with:
    image-ref: 'myapp:latest'
    severity: 'HIGH,CRITICAL'`,
    interviewTip:'Knowing scanning tools shows production awareness. Also mention: keeping base images updated (`FROM node:20-alpine` not `node:lts`), using distroless images to minimise attack surface.'
  },

  // ── STORAGE & LOGGING (difficulty 3) ────────────────
  {
    id:'dk-024', topic:'docker', category:'Logging', difficulty:3, isInterview:false,
    q:'How do you view container logs and what are the log driver options?',
    a:'docker logs containerID\nLog drivers: json-file (default), syslog, journald, fluentd, awslogs, splunk',
    explanation:'`docker logs` reads from the container\'s log driver. Default `json-file` stores logs on disk — can fill disk. In production, use external log drivers: `awslogs` sends to CloudWatch, `fluentd` forwards to ELK/Loki. `--log-opt max-size=10m max-file=3` limits local log size.',
    example:`docker logs my_container
docker logs -f my_container        # follow (like tail -f)
docker logs --tail 100 my_container
docker logs --since 1h my_container

# Set log driver in Compose:
logging:
  driver: "json-file"
  options:
    max-size: "10m"
    max-file: "3"`,
  },

  // ── ADVANCED (difficulty 4–5) ────────────────────────
  {
    id:'dk-025', topic:'docker', category:'Advanced', difficulty:4, isInterview:true,
    q:'What is Docker BuildKit and what advantages does it offer?',
    a:'Next-gen build engine: parallel builds, better caching, secret mounting, SSH forwarding, faster.',
    explanation:'BuildKit (enabled by default in Docker 23+) replaces the legacy builder. Key features: **parallel stage execution** in multi-stage builds, **RUN --mount=type=cache** for persistent build caches (npm, pip, go modules), **RUN --mount=type=secret** for build-time secrets that don\'t appear in layers, inline cache with `--cache-from`.',
    example:`# Enable (if not default):
export DOCKER_BUILDKIT=1

# Cache pip packages across builds:
RUN --mount=type=cache,target=/root/.cache/pip \\
    pip install -r requirements.txt

# Use SSH key without baking it into image:
RUN --mount=type=ssh git clone git@github.com:private/repo.git

# Build with inline cache for CI:
docker build --cache-from myapp:latest -t myapp:new .`,
    interviewTip:'BuildKit knowledge signals senior-level Docker expertise. RUN --mount=type=secret is the correct way to use credentials at build time without them appearing in `docker history`.'
  },
  {
    id:'dk-026', topic:'docker', category:'Advanced', difficulty:4, isInterview:false,
    q:'What is Docker content trust (DCT) and image signing?',
    a:'DCT ensures you only pull/run cryptographically signed images. Prevents supply-chain attacks.',
    explanation:'`DOCKER_CONTENT_TRUST=1` enables DCT. Images must be signed with Notary before they can be pulled. If an image is not signed or signature doesn\'t match, Docker refuses to pull it. This prevents man-in-the-middle attacks and ensures image integrity. In regulated environments (finance, healthcare), DCT may be required.',
    example:`# Enable Docker Content Trust:
export DOCKER_CONTENT_TRUST=1

# Sign when pushing:
docker push myregistry/myapp:1.0

# With trust enabled, unsigned images fail:
docker pull unsigned-image:latest  # ← FAILS`,
  },
  {
    id:'dk-027', topic:'docker', category:'Advanced', difficulty:4, isInterview:true,
    q:'What is the difference between Docker Swarm and Kubernetes?',
    a:'Swarm: simple, built-in Docker orchestration. Kubernetes: complex, powerful, industry standard for production.',
    explanation:'**Docker Swarm** is Docker\'s native clustering. Simpler to set up, uses Compose file format, good for small teams. **Kubernetes** is the industry standard: more complex, but far more powerful — auto-scaling, advanced scheduling, self-healing, massive ecosystem. For new projects, Kubernetes (or managed K8s: EKS, GKE, AKS) is the standard choice.',
    example:`# Docker Swarm:
docker swarm init
docker service create --replicas 3 nginx
docker service scale web=5

# Kubernetes equivalent:
kubectl create deployment web --image=nginx --replicas=3
kubectl scale deployment web --replicas=5`,
    interviewTip:'Most interviewers expect you to know: "Swarm is simpler but Kubernetes has won the orchestration war." Be ready to discuss Kubernetes\' advantages: HPA, PodDisruptionBudgets, StatefulSets, etc.'
  },
  {
    id:'dk-028', topic:'docker', category:'Advanced', difficulty:4, isInterview:false,
    q:'Explain Docker namespace isolation: what namespaces does Docker use?',
    a:'PID, Network, Mount, UTS (hostname), IPC, User namespaces — each isolates a different aspect.',
    explanation:'Linux namespaces are the foundation of container isolation. **PID**: container has its own process tree (PID 1 is the container process). **Network**: private network stack. **Mount**: private filesystem view. **UTS**: independent hostname. **IPC**: isolated inter-process communication. **User**: UID/GID mapping (rootless Docker). Containers share the host kernel — they\'re not VMs.',
    example:`# See namespaces of a container process:
docker inspect <cid> --format='{{.State.Pid}}'
sudo ls -la /proc/<pid>/ns/

# Rootless Docker (user namespace):
dockerd-rootless-setuptool.sh install`,
  },
  {
    id:'dk-029', topic:'docker', category:'Advanced', difficulty:5, isInterview:true,
    q:'How does copy-on-write (CoW) work in Docker image layers?',
    a:'Each container gets a thin writable layer on top of read-only image layers. Files are only copied to the writable layer when modified.',
    explanation:'Docker images use a union filesystem (overlay2 by default). All layers are read-only and shared between containers using the same image. Each container has one thin **writable layer** on top. When a container modifies a file, the file is **copied-up** from the read-only layer to the writable layer (copy-on-write). This makes container creation near-instant and very space-efficient.',
    example:`# View layers:
docker history myapp:1.0

# Inspect storage driver:
docker info | grep "Storage Driver"
# overlay2 is standard on modern Linux

# Container writable layer location:
/var/lib/docker/overlay2/<container-id>/diff/`,
    interviewTip:'CoW explains why container creation is fast (no data copying), why many containers sharing an image use little extra disk, and why you shouldn\'t store large mutable data in the container layer — use volumes.'
  },
  {
    id:'dk-030', topic:'docker', category:'Advanced', difficulty:5, isInterview:false,
    q:'What is a distroless image and when should you use one?',
    a:'Minimal image containing only the app and its runtime — no shell, no package manager, no OS tools. Smallest attack surface.',
    explanation:'Google\'s distroless images contain only what the application needs to run. No `bash`, no `apt`, no `curl`. Benefits: smallest possible attack surface (fewer packages = fewer CVEs), smaller image size, forces 12-factor app design. Trade-off: no shell for debugging. Use `docker debug` or ephemeral debug containers for troubleshooting.',
    example:`FROM golang:1.21 AS builder
WORKDIR /app
COPY . .
RUN CGO_ENABLED=0 go build -o server .

# Distroless final stage:
FROM gcr.io/distroless/static-debian12
COPY --from=builder /app/server /server
EXPOSE 8080
ENTRYPOINT ["/server"]

# No shell — debug with:
docker debug mycontainer`,
  },

  // ── PRODUCTION PATTERNS (difficulty 3–4) ────────────
  {
    id:'dk-031', topic:'docker', category:'Production', difficulty:3, isInterview:true,
    q:'What are best practices for writing production Dockerfiles?',
    a:'Small base image, non-root user, multi-stage build, pinned versions, .dockerignore, HEALTHCHECK, minimal layers.',
    explanation:'Production Dockerfile checklist: (1) Use specific version tags — not `latest`. (2) Multi-stage builds to minimize size. (3) Run as non-root `USER`. (4) `.dockerignore` to exclude dev files. (5) Combine `RUN` commands to reduce layers. (6) `HEALTHCHECK` for orchestration. (7) `COPY` over `ADD`. (8) `exec` form for CMD/ENTRYPOINT for proper signal handling.',
    example:`FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM node:20-alpine
RUN addgroup -S app && adduser -S app -G app
WORKDIR /app
COPY --from=deps --chown=app:app /app/node_modules ./node_modules
COPY --chown=app:app . .
USER app
HEALTHCHECK --interval=30s CMD wget -qO- localhost:3000/health
EXPOSE 3000
CMD ["node", "server.js"]`,
    interviewTip:'Demonstrates production maturity. Cover all 7+ points. Bonus: mention BuildKit `--mount=type=cache` for faster builds.'
  },
  {
    id:'dk-032', topic:'docker', category:'Production', difficulty:3, isInterview:false,
    q:'How do you pass configuration to containers at runtime?',
    a:'Environment variables (-e / env_file), Docker secrets (Swarm), mounted config files (volumes), or config maps (K8s).',
    explanation:'**Never bake secrets into images.** Options: `-e KEY=val` for single vars; `--env-file .env` for multiple; Docker secrets (encrypted, Swarm/K8s managed); volume-mounted config files. For Kubernetes: ConfigMaps for config, Secrets for sensitive data. Use secret managers (AWS Secrets Manager, Vault) in production.',
    example:`# Environment variables:
docker run -e DB_PASSWORD=secret myapp

# Env file:
docker run --env-file .env myapp

# Docker secret (Swarm):
echo "mypassword" | docker secret create db_pass -
docker service create --secret db_pass myapp

# Mounted config:
docker run -v /host/config.yml:/app/config.yml myapp`,
  },

  // ── DEBUGGING (difficulty 3) ─────────────────────────
  {
    id:'dk-033', topic:'docker', category:'Debugging', difficulty:3, isInterview:false,
    q:'How do you debug a failing container that exits immediately?',
    a:`docker logs <id>, docker inspect <id>, override entrypoint with --entrypoint sh, check exit code`,
    explanation:'Troubleshooting sequence: (1) `docker logs <id>` — see what the process printed before dying. (2) `docker inspect <id>` — check exit code, OOMKilled status, mounts. (3) `docker run --entrypoint sh -it myapp` — override entrypoint to get a shell. (4) `docker run --rm -it myapp sh` — start fresh with shell. Check: missing env vars, file not found, permission denied.',
    example:`# See logs of dead container:
docker logs my_container

# Inspect exit info:
docker inspect my_container | grep -A5 '"State"'

# Override entrypoint to debug:
docker run --entrypoint sh -it myapp:1.0

# Check if OOM killed:
docker inspect my_container --format='{{.State.OOMKilled}}'`,
  },
  {
    id:'dk-034', topic:'docker', category:'Debugging', difficulty:3, isInterview:false,
    q:'How do you copy files between a container and the host?',
    a:'docker cp containerID:/path/in/container /host/path',
    explanation:'`docker cp` works bidirectionally — host to container or container to host. It works even on stopped containers. Useful for extracting logs, config files, or binaries from containers for inspection.',
    example:`# Container → Host:
docker cp my_container:/var/log/app.log ./app.log
docker cp my_container:/app/config/ ./backup_config/

# Host → Container:
docker cp ./new_config.yaml my_container:/app/config.yaml`,
  },

  // ── CLEANUP (difficulty 2) ───────────────────────────
  {
    id:'dk-035', topic:'docker', category:'Maintenance', difficulty:2, isInterview:false,
    q:'How do you clean up unused Docker resources to free disk space?',
    a:'docker system prune   (add -a to also remove unused images)',
    explanation:'Docker accumulates: stopped containers, dangling images (untagged layers), unused volumes, unused networks. `docker system prune` removes them all in one command. `-a` also removes images not referenced by any container. `--volumes` includes unused volumes (careful — this deletes data!). Run regularly on build servers.',
    example:`docker system prune          # stopped containers + dangling images
docker system prune -a       # also unused images
docker system prune -a --volumes  # ⚠ also delete volumes!

# Individual cleanup:
docker container prune       # stopped containers
docker image prune -a        # unused images
docker volume prune          # unused volumes
docker builder prune         # BuildKit cache`,
  },

  // ── DOCKER IN CI/CD (difficulty 3–4) ────────────────
  {
    id:'dk-036', topic:'docker', category:'CI/CD', difficulty:3, isInterview:true,
    q:'How do you build and push Docker images in a CI/CD pipeline?',
    a:'Build with BuildKit, tag with git SHA + latest, push to registry, then deploy.',
    explanation:'Standard CI/CD Docker workflow: (1) Authenticate to registry. (2) Build image with `--cache-from` to speed up builds. (3) Tag with both the git SHA (immutable) and `latest` or branch name. (4) Push both tags. (5) Deploy by updating the service to use the new SHA tag. Always use SHA tags in production — `latest` is mutable.',
    example:`# GitHub Actions example:
- name: Build and push
  uses: docker/build-push-action@v5
  with:
    context: .
    push: true
    tags: |
      myregistry/myapp:\${{ github.sha }}
      myregistry/myapp:latest
    cache-from: type=gha
    cache-to: type=gha,mode=max`,
    interviewTip:'Mention: never use `latest` in production deploys (not reproducible), always use specific SHA tags. Also: image scanning in CI, multi-platform builds with `--platform linux/amd64,linux/arm64`.'
  },
  {
    id:'dk-037', topic:'docker', category:'CI/CD', difficulty:4, isInterview:false,
    q:'What is Docker-in-Docker (DinD) and what are its alternatives?',
    a:'Running Docker inside a Docker container. Needed for CI. Alternatives: Kaniko, Buildah, img (rootless, more secure).',
    explanation:'CI runners are often containers themselves. To build Docker images inside them you need DinD. Traditional DinD requires `--privileged` (security risk). **Kaniko**: builds images from Dockerfile inside container without Docker daemon, no privilege needed. **Buildah**: OCI-compliant builder, rootless. GitHub Actions uses Buildkit by default.',
    example:`# Kaniko in Kubernetes CI:
containers:
- name: kaniko
  image: gcr.io/kaniko-project/executor:latest
  args:
  - "--context=git://github.com/myorg/myrepo"
  - "--destination=myregistry/myapp:latest"
  - "--cache=true"`,
  },

  // ── ORCHESTRATION BASICS (difficulty 3) ─────────────
  {
    id:'dk-038', topic:'docker', category:'Orchestration', difficulty:3, isInterview:false,
    q:'What is Docker Swarm mode and how do you initialise it?',
    a:`docker swarm init
Creates a single-node Swarm. Use docker service create to deploy services.`,
    explanation:'Swarm mode turns a Docker host into a cluster manager. Worker nodes join with the token printed by `init`. Services (not containers) are the deploy unit — Swarm manages replicas, scheduling, and rolling updates. Uses the same Compose YAML format (version 3 stack files). Good for small teams who know Docker but don\'t need Kubernetes complexity.',
    example:`docker swarm init --advertise-addr 192.168.1.10
# Output: docker swarm join --token <token> 192.168.1.10:2377

# Deploy a stack:
docker stack deploy -c docker-compose.yml myapp

# Inspect services:
docker service ls
docker service ps myapp_web`,
  },

  // ── MONITORING (difficulty 3) ────────────────────────
  {
    id:'dk-039', topic:'docker', category:'Monitoring', difficulty:3, isInterview:false,
    q:'How do you monitor Docker container resource usage?',
    a:'docker stats (live), docker inspect, cAdvisor + Prometheus for production monitoring.',
    explanation:'`docker stats` shows live CPU, memory, network, and disk I/O for all running containers. For production, use **cAdvisor** (Google) to expose container metrics to Prometheus, then visualise in Grafana. Loki for logs. `docker events` streams real-time events (start, stop, OOM kill).',
    example:`# Live stats:
docker stats
docker stats --no-stream          # snapshot only

# Events:
docker events --filter type=container

# cAdvisor (expose on :8080):
docker run -d --name=cadvisor \\
  -v /var/run/docker.sock:/var/run/docker.sock \\
  gcr.io/cadvisor/cadvisor`,
  },

  // ── COMPOSE ADVANCED (difficulty 3–4) ───────────────
  {
    id:'dk-040', topic:'docker', category:'Compose', difficulty:3, isInterview:false,
    q:'How do you use multiple Compose files for different environments?',
    a:'docker compose -f docker-compose.yml -f docker-compose.prod.yml up\nLater file overrides earlier.',
    explanation:'Base `docker-compose.yml` has common service definitions. Override files add/replace environment-specific config. `-f` flag can be chained. `docker-compose.override.yml` is automatically merged with the base file. Common pattern: base + dev override (bind mounts, debug ports) or base + prod override (replicas, resource limits, logging drivers).',
    example:`# docker-compose.yml (base):
services:
  web:
    image: myapp

# docker-compose.prod.yml (override):
services:
  web:
    image: myapp:\${IMAGE_TAG}
    deploy:
      replicas: 3
    logging:
      driver: awslogs

# Run:
docker compose -f docker-compose.yml -f docker-compose.prod.yml up`,
  },
  {
    id:'dk-041', topic:'docker', category:'Compose', difficulty:4, isInterview:false,
    q:'What is a Docker Compose profile and when is it useful?',
    a:'Profiles group services so you can selectively start subsets (e.g. only start monitoring stack when needed).',
    explanation:'Profiles let you mark optional services. `docker compose up` only starts services without a profile or with the active profile. Use cases: start the debug/monitoring/migration service only when explicitly needed, different feature flags per environment.',
    example:`services:
  app:
    image: myapp          # always starts

  docs:
    image: docs-server
    profiles: [dev]       # only with --profile dev

  prometheus:
    image: prom/prometheus
    profiles: [monitoring]

# Usage:
docker compose up                    # app only
docker compose --profile dev up      # app + docs
docker compose --profile monitoring up  # app + prometheus`,
  },

  // ── EXTRAS (difficulty 2–3) ──────────────────────────
  {
    id:'dk-042', topic:'docker', category:'Basics', difficulty:2, isInterview:false,
    q:'What is the difference between `docker stop` and `docker kill`?',
    a:'stop: sends SIGTERM (graceful), waits 10s, then SIGKILL.\nkill: sends SIGKILL immediately (no cleanup).',
    explanation:'`docker stop` gives the application a chance to handle SIGTERM — close connections, flush buffers, clean up temp files. After the timeout (default 10s, configurable with `-t`), it sends SIGKILL. `docker kill` sends SIGKILL immediately — the process has no chance to clean up. Always prefer `stop` for production containers.',
    example:`docker stop my_container           # graceful, 10s timeout
docker stop -t 30 my_container     # 30s timeout
docker kill my_container           # immediate
docker kill --signal SIGHUP nginx  # reload config`,
  },
  {
    id:'dk-043', topic:'docker', category:'Networking', difficulty:3, isInterview:false,
    q:'How do containers on the same Docker network communicate?',
    a:'By container name (DNS). Docker\'s embedded DNS resolves container names on custom networks.',
    explanation:'On a **custom bridge network**, Docker\'s embedded DNS server resolves container names to their IPs automatically. So `curl http://web:3000` from one container reaches the container named `web`. On the **default bridge** network, name resolution does not work — use `--link` (deprecated) or IPs. Always create custom networks.',
    example:`docker network create mynet
docker run -d --network mynet --name web nginx
docker run -d --network mynet --name db postgres

# From any container on mynet:
docker exec web curl http://db:5432  # resolves 'db' by name!`,
  },
  {
    id:'dk-044', topic:'docker', category:'Images', difficulty:2, isInterview:false,
    q:'What are some good minimal base images to use?',
    a:'alpine (~5MB), distroless, scratch (empty), slim variants (debian-slim, node:alpine)',
    explanation:'Smaller base images = faster pulls, less attack surface, fewer CVEs. **alpine**: musl libc, busybox, 5MB — popular for many languages. **distroless** (Google): even smaller, no shell. **scratch**: completely empty — for compiled binaries. **slim variants**: official images with non-essential packages removed. Trade-off: alpine uses musl libc which occasionally causes compatibility issues with glibc-linked binaries.',
    example:`FROM alpine:3.19          # 5MB, most popular
FROM debian:bookworm-slim # larger but glibc
FROM node:20-alpine       # Node on Alpine
FROM python:3.12-slim     # slim Python
FROM scratch              # empty (for compiled Go/Rust)
FROM gcr.io/distroless/nodejs20-debian12  # distroless Node`,
  },
  {
    id:'dk-045', topic:'docker', category:'Basics', difficulty:1, isInterview:false,
    q:'How do you remove containers and images?',
    a:`docker rm containerID       # remove stopped container
docker rmi imageID           # remove image
docker rm -f containerID     # force remove running container`,
    explanation:'`docker rm` removes stopped containers. `-f` force-removes running ones (sends SIGKILL first). `docker rmi` removes an image (must not be used by any container). `-f` forces removal even if used. Removing an image doesn\'t affect running containers — they have the image\'s layers already. `docker system prune` is the bulk cleanup command.',
    example:`docker rm my_container
docker rm $(docker ps -aq)     # remove ALL stopped
docker rmi nginx:latest
docker rmi $(docker images -q) # remove all images`,
  },

  // ── REGISTRY ADVANCED (difficulty 4) ────────────────
  {
    id:'dk-046', topic:'docker', category:'Registry', difficulty:4, isInterview:false,
    q:'How do you set up a private Docker registry?',
    a:'docker run registry:2 — runs the official open-source registry locally or on a server.',
    explanation:'The official `registry:2` image runs a Docker Registry v2 API. For production: add TLS (reverse proxy with nginx/traefik + Let\'s Encrypt), add authentication (htpasswd or OAuth). Cloud-managed options: AWS ECR, GCR, ACR, Harbor (enterprise open-source with vulnerability scanning, RBAC, image replication).',
    example:`# Simple local registry:
docker run -d -p 5000:5000 --name registry registry:2

# Push to it:
docker tag myapp localhost:5000/myapp:1.0
docker push localhost:5000/myapp:1.0

# Harbor (production-grade):
helm install harbor harbor/harbor \\
  --set expose.type=ingress \\
  --set externalURL=https://harbor.example.com`,
  },

  // ── INTERVIEW SPECIALS (difficulty 3–4) ─────────────
  {
    id:'dk-047', topic:'docker', category:'Interview', difficulty:3, isInterview:true,
    q:'How is a Docker container different from a virtual machine?',
    a:'VMs virtualise hardware (full OS). Containers share host kernel, virtualise OS-level isolation only. Containers start in ms, VMs in minutes.',
    explanation:'**VM**: Hypervisor virtualises hardware. Each VM has its own full OS kernel, guest OS. Heavy — GBs of disk, minutes to start. Strong isolation (separate kernels). **Container**: Shares host kernel, uses Linux namespaces and cgroups for isolation. Lightweight — MBs, starts in milliseconds. Weaker isolation (same kernel). Docker containers are not VMs — they\'re isolated processes.',
    example:`VM advantages:          Container advantages:
- Full OS isolation      - Millisecond startup
- Hardware virtualisation - MB vs GB footprint
- Different kernels      - Portable, consistent
- VM snapshots           - Developer friendly
                         - Better density`,
    interviewTip:'Key phrase: "Containers virtualise the OS, VMs virtualise the hardware." Also: containers share the host kernel — a kernel exploit can affect all containers on a host, which is why container security matters.'
  },
  {
    id:'dk-048', topic:'docker', category:'Interview', difficulty:3, isInterview:true,
    q:'What happens when you run `docker build`? Walk through the steps.',
    a:'Docker client sends build context to daemon → daemon parses Dockerfile → executes each instruction creating layers → tags final image.',
    explanation:'Step by step: (1) Docker CLI packages the build context (directory) and sends it to the Docker daemon. (2) Daemon reads Dockerfile instructions. (3) For each instruction: check if cache hit → if yes, reuse layer; if no, execute instruction in a temporary container → commit result as new layer. (4) Final instruction creates the image. (5) Image is tagged. With BuildKit: dependency graph is analysed, parallel stages run concurrently.',
    example:`# What happens under the hood:
docker build -t myapp .

1. Context sent to daemon (watch for: "Sending build context... 2.5MB")
2. Parse Dockerfile
3. FROM ubuntu:22.04    → pull/use cached layer
4. RUN apt-get update   → run in temp container, commit
5. COPY app.py /app/    → add file layer
6. CMD [...]            → metadata only, no layer
7. Tag as "myapp:latest"`,
    interviewTip:'Interviewers want: understanding of layers, caching, build context. Mention: large build contexts slow things down, hence .dockerignore. Mention BuildKit for bonus points.'
  },
  {
    id:'dk-049', topic:'docker', category:'Interview', difficulty:4, isInterview:true,
    q:'How would you reduce a Docker image from 1GB to under 100MB?',
    a:'Multi-stage build, Alpine base, remove build deps, clean apt cache, .dockerignore, compile ahead of time.',
    explanation:'Image bloat sources: (1) Full OS base image. (2) Build tools left in final image. (3) Package manager caches. (4) Source code and tests. (5) Development dependencies. Solutions: multi-stage build (compile in large image, copy only artifact to small), Alpine or distroless base, `RUN apt-get install ... && apt-get clean && rm -rf /var/lib/apt/lists/*`, only copy production deps.',
    example:`# Before (1GB+):
FROM node:20                    # 1GB
COPY . .
RUN npm install                 # includes devDeps

# After (< 150MB):
FROM node:20-alpine AS deps
COPY package*.json ./
RUN npm ci --only=production    # no devDeps

FROM node:20-alpine
COPY --from=deps /app/node_modules ./node_modules
COPY src/ ./src/
USER node`,
    interviewTip:'Be methodical: check `docker history myapp:1.0` to see which layers are large. Common culprits: package caches in RUN steps, full base images, copying node_modules from host.'
  },
  {
    id:'dk-050', topic:'docker', category:'Interview', difficulty:4, isInterview:true,
    q:'How do you implement zero-downtime deployments with Docker?',
    a:'Rolling update (Swarm/K8s), blue-green deployment, or load balancer with health checks.',
    explanation:'**Rolling update**: gradually replace old containers with new ones — Swarm `docker service update --update-parallelism 1`. **Blue-green**: run new version alongside old, switch traffic at load balancer level, instant rollback by switching back. **Canary**: route small % of traffic to new version first. All require health checks so the load balancer knows when new container is ready.',
    example:`# Docker Swarm rolling update:
docker service update \\
  --image myapp:v2 \\
  --update-parallelism 1 \\
  --update-delay 30s \\
  --update-failure-action rollback \\
  myapp_web

# Blue-green with Compose:
docker compose -f docker-compose.blue.yml up -d
# Test v2, then update nginx upstream to blue`,
    interviewTip:'For K8s: mention Deployment strategy `RollingUpdate` with `maxUnavailable: 0` and `maxSurge: 1`. Plus readinessProbe to ensure traffic only goes to ready pods.'
  },
];

// ── DOCKER CHEATSHEET ──────────────────────────────────
const DOCKER_CHEAT = [
  { title:'Basics', color:'#2496ed', items:[
    {cmd:'docker run -d -p 8080:80 nginx',      desc:'Start nginx in background, expose port'},
    {cmd:'docker run -it ubuntu bash',           desc:'Interactive Ubuntu shell'},
    {cmd:'docker ps / docker ps -a',            desc:'Running / all containers'},
    {cmd:'docker exec -it <id> sh',             desc:'Shell into running container'},
    {cmd:'docker logs -f <id>',                 desc:'Follow container logs'},
    {cmd:'docker stop / rm <id>',               desc:'Stop / remove container'},
  ]},
  { title:'Images', color:'#4ecdc4', items:[
    {cmd:'docker build -t name:tag .',          desc:'Build image from Dockerfile'},
    {cmd:'docker build --no-cache -t name .',   desc:'Build without layer cache'},
    {cmd:'docker images',                       desc:'List local images'},
    {cmd:'docker rmi image:tag',                desc:'Remove image'},
    {cmd:'docker pull image:tag',               desc:'Pull image from registry'},
    {cmd:'docker push user/image:tag',          desc:'Push image to registry'},
    {cmd:'docker history image:tag',            desc:'Show image layers'},
    {cmd:'docker inspect image:tag',            desc:'Full image metadata JSON'},
  ]},
  { title:'Volumes', color:'#ffd43b', items:[
    {cmd:'docker run -v name:/data img',        desc:'Named volume mount'},
    {cmd:'docker run -v $(pwd):/app img',       desc:'Bind mount current dir'},
    {cmd:'docker volume ls / inspect name',     desc:'List / inspect volumes'},
    {cmd:'docker volume rm name',               desc:'Remove volume'},
    {cmd:'docker volume prune',                 desc:'Remove unused volumes'},
  ]},
  { title:'Networks', color:'#7b42bc', items:[
    {cmd:'docker network create mynet',         desc:'Create custom bridge network'},
    {cmd:'docker run --network mynet img',      desc:'Attach container to network'},
    {cmd:'docker network ls / inspect mynet',   desc:'List / inspect networks'},
    {cmd:'docker network connect mynet <id>',   desc:'Connect running container'},
  ]},
  { title:'Docker Compose', color:'#3dff7a', items:[
    {cmd:'docker compose up -d',                desc:'Start all services detached'},
    {cmd:'docker compose up --build',           desc:'Rebuild images then start'},
    {cmd:'docker compose down',                 desc:'Stop and remove containers'},
    {cmd:'docker compose down -v',              desc:'Also remove volumes'},
    {cmd:'docker compose logs -f service',      desc:'Follow service logs'},
    {cmd:'docker compose ps',                   desc:'List Compose services'},
    {cmd:'docker compose exec web sh',          desc:'Shell into service container'},
    {cmd:'docker compose scale web=3',          desc:'Scale service replicas'},
  ]},
  { title:'Cleanup', color:'#ff4d6a', items:[
    {cmd:'docker system prune',                 desc:'Remove unused resources'},
    {cmd:'docker system prune -a',              desc:'Also remove unused images'},
    {cmd:'docker container prune',              desc:'Remove stopped containers'},
    {cmd:'docker image prune -a',               desc:'Remove unused images'},
    {cmd:'docker system df',                    desc:'Show Docker disk usage'},
  ]},
  { title:'Debugging', color:'#ff8c42', items:[
    {cmd:'docker inspect <id>',                 desc:'Full container metadata'},
    {cmd:'docker stats',                        desc:'Live resource usage'},
    {cmd:'docker diff <id>',                    desc:'Changed files in container'},
    {cmd:'docker cp <id>:/path ./local',        desc:'Copy file from container'},
    {cmd:'docker events',                       desc:'Real-time Docker events'},
    {cmd:'docker top <id>',                     desc:'Processes inside container'},
  ]},
];

// Export to window scope for dynamic script loading
window.DOCKER_CARDS = DOCKER_CARDS;
window.DOCKER_CHEAT = DOCKER_CHEAT;
