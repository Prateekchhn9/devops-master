// ═══════════════════════════════════════════════════════
// GITHUB-ACTIONS.JS — 40 verified cards, Beginner → Expert
// ═══════════════════════════════════════════════════════

const GITHUB_CARDS = [

  {
    id:'gh-001', topic:'github', category:'Basics', difficulty:1, isInterview:true,
    q:'What is GitHub Actions and what are its core components?',
    a:'GitHub-native CI/CD. Core: Workflows (YAML files), Events (triggers), Jobs, Steps, Actions, Runners.',
    explanation:'**Workflow**: YAML file in `.github/workflows/`. **Event**: what triggers it (push, PR, schedule, manual). **Job**: a group of steps running on one runner. Jobs can run in parallel or in sequence. **Step**: individual task (run a shell command or use an Action). **Action**: reusable step unit (from Marketplace or your own). **Runner**: VM where jobs execute (GitHub-hosted or self-hosted).',
    example:`# .github/workflows/ci.yml
name: CI Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v4
    - uses: actions/setup-node@v4
      with:
        node-version: '20'
    - run: npm ci
    - run: npm test`,
    interviewTip:'Key differentiators vs Jenkins: no server to manage, YAML-native, GitHub-integrated, marketplace of Actions, matrix builds, environment secrets. Pricing: free for public repos, free minutes for private.'
  },
  {
    id:'gh-002', topic:'github', category:'Basics', difficulty:1, isInterview:false,
    q:'What are the common GitHub Actions trigger events?',
    a:'push, pull_request, schedule (cron), workflow_dispatch (manual), release, workflow_call (reusable)',
    explanation:'Events control when workflows run. `push`: on git push (filter by branch/tag). `pull_request`: on PR events (opened, synchronize, closed). `schedule`: cron syntax for periodic runs. `workflow_dispatch`: manual trigger via UI or API, can accept inputs. `release`: on release events. `workflow_call`: called from another workflow (reusable workflows). `repository_dispatch`: triggered via REST API.',
    example:`on:
  push:
    branches: [main, 'release/**']
    paths: ['src/**', 'package.json']  # only if these change

  pull_request:
    types: [opened, synchronize, reopened]

  schedule:
  - cron: '0 2 * * 1'     # Monday 2 AM

  workflow_dispatch:
    inputs:
      environment:
        description: 'Deploy target'
        required: true
        default: 'staging'
        type: choice
        options: [staging, production]`
  },
  {
    id:'gh-003', topic:'github', category:'Jobs', difficulty:2, isInterview:true,
    q:'How do you make jobs run sequentially (with dependencies) in GitHub Actions?',
    a:'Use needs: job_name. The dependent job waits for listed jobs to succeed.',
    explanation:'By default, jobs run in parallel. `needs` creates dependencies. A job only starts if all its `needs` jobs succeed. `if: always()` can override to run even if dependencies failed. `needs.job_name.outputs` passes data between jobs. `if: needs.test.result == "success"` for conditional logic.',
    example:`jobs:
  test:
    runs-on: ubuntu-latest
    steps:
    - run: npm test

  build:
    needs: test        # wait for test to pass
    runs-on: ubuntu-latest
    steps:
    - run: docker build -t myapp .

  deploy-staging:
    needs: build
    runs-on: ubuntu-latest
    steps:
    - run: ./deploy.sh staging

  deploy-prod:
    needs: [test, build, deploy-staging]  # all must pass
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'   # only on main
    steps:
    - run: ./deploy.sh production`,
    interviewTip:'`needs` is the key to pipeline orchestration. Pass outputs between jobs: `outputs: { sha: \${{ steps.tag.outputs.sha }} }` in producer, `\${{ needs.build.outputs.sha }}` in consumer.'
  },
  {
    id:'gh-004', topic:'github', category:'Secrets', difficulty:2, isInterview:true,
    q:'How do you manage secrets in GitHub Actions?',
    a:'Secrets stored in repo/org/environment settings. Access via ${{ secrets.SECRET_NAME }}. Never printed in logs (masked).',
    explanation:'Secrets are encrypted at rest and only exposed to selected workflows. Types: **Repository secrets**: available to all workflows in the repo. **Organisation secrets**: shared across repos. **Environment secrets**: scoped to deployment environments (prod, staging) — combine with environment protection rules (required reviewers). Access in workflows: `\${{ secrets.MY_SECRET }}`. Automatically masked in logs.',
    example:`jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: production    # uses environment secrets + protection

    steps:
    - name: Configure AWS
      uses: aws-actions/configure-aws-credentials@v4
      with:
        aws-access-key-id: \${{ secrets.AWS_ACCESS_KEY_ID }}
        aws-secret-access-key: \${{ secrets.AWS_SECRET_ACCESS_KEY }}
        aws-region: us-east-1

    - name: Push to Docker Hub
      run: |
        echo "\${{ secrets.DOCKER_PASSWORD }}" | docker login -u "\${{ secrets.DOCKER_USERNAME }}" --password-stdin
        docker push myapp:latest`,
    interviewTip:'Better than static AWS keys: use OIDC federation. AWS + GitHub OIDC = no long-term credentials. GitHub Actions can assume an IAM role via OIDC trust policy. `aws-actions/configure-aws-credentials` supports this natively.'
  },
  {
    id:'gh-005', topic:'github', category:'Jobs', difficulty:2, isInterview:true,
    q:'What is a matrix strategy in GitHub Actions?',
    a:'Runs a job multiple times with different variable combinations. Great for multi-version, multi-OS, multi-platform testing.',
    explanation:'Matrix strategy creates a job for each combination of matrix variables. E.g., `node: [18, 20]` × `os: [ubuntu, windows]` = 4 jobs running in parallel. `matrix.include` adds specific combinations. `matrix.exclude` removes specific combinations. `fail-fast: false` continues other matrix jobs even if one fails.',
    example:`jobs:
  test:
    strategy:
      fail-fast: false
      matrix:
        node: [18, 20, 22]
        os: [ubuntu-latest, windows-latest, macos-latest]
        exclude:
        - node: 18
          os: macos-latest   # skip this combo

    runs-on: \${{ matrix.os }}
    steps:
    - uses: actions/checkout@v4
    - uses: actions/setup-node@v4
      with:
        node-version: \${{ matrix.node }}
    - run: npm test`,
    interviewTip:'Matrix is one of GitHub Actions\' killer features. Use for: multi-version testing, multi-architecture Docker builds (linux/amd64 + linux/arm64), multi-cloud deployments, cross-browser testing.'
  },
  {
    id:'gh-006', topic:'github', category:'Actions', difficulty:2, isInterview:false,
    q:'What are the different types of GitHub Actions and how do you use them?',
    a:'Docker: run in container. JavaScript/TypeScript: run in Node. Composite: combine multiple steps. Use via uses: owner/action@version.',
    explanation:'**Docker container action**: most flexible, any language, but slower (container startup). **JavaScript action**: fastest (runs directly in Node.js). **Composite action**: combines multiple `run`/`uses` steps — share sequences across workflows without publishing to Marketplace. Version pin actions with SHA for security (not just tag).',
    example:`steps:
# Marketplace action:
- uses: actions/checkout@v4
- uses: actions/setup-python@v5
  with:
    python-version: '3.12'

# From same repo:
- uses: ./.github/actions/my-action

# Pin to SHA (most secure):
- uses: actions/checkout@692973e754b5e8b4a4987c03af04b3b5da1be87d

# Composite action (.github/actions/setup/action.yml):
name: 'Setup'
runs:
  using: composite
  steps:
  - run: pip install -r requirements.txt
    shell: bash
  - run: pre-commit install
    shell: bash`
  },
  {
    id:'gh-007', topic:'github', category:'OIDC', difficulty:3, isInterview:true,
    q:'What is OIDC federation in GitHub Actions and why is it better than storing AWS credentials as secrets?',
    a:'OIDC: GitHub Actions assumes IAM roles via short-lived tokens. No long-term credentials stored. More secure.',
    explanation:'Traditional: Store AWS_ACCESS_KEY_ID + AWS_SECRET_ACCESS_KEY as GitHub secrets — long-lived credentials, rotation burden, exposure risk. **OIDC**: GitHub acts as an identity provider. AWS IAM role has a trust policy allowing GitHub\'s OIDC provider to assume it for specific repo/branch. GitHub Actions requests a short-lived JWT token, exchanges it for temporary AWS credentials. No stored secrets, auto-expiry.',
    example:`# AWS IAM role trust policy:
{
  "Principal": {"Federated": "arn:aws:iam::123:oidc-provider/token.actions.githubusercontent.com"},
  "Condition": {
    "StringLike": {
      "token.actions.githubusercontent.com:sub":
        "repo:myorg/myrepo:ref:refs/heads/main"
    }
  }
}

# Workflow:
permissions:
  id-token: write   # required for OIDC
  contents: read

steps:
- uses: aws-actions/configure-aws-credentials@v4
  with:
    role-to-assume: arn:aws:iam::123:role/GitHubActions
    aws-region: us-east-1`,
    interviewTip:'OIDC = no stored credentials. Short-lived tokens (15min). Scoped to specific repo/branch. Supported by AWS, GCP, Azure, Vault. This is the modern best practice and shows strong security knowledge.'
  },
  {
    id:'gh-008', topic:'github', category:'Environments', difficulty:3, isInterview:true,
    q:'What are GitHub Actions Environments and how do they enable deployment gates?',
    a:'Environments: named deployment targets (staging, production) with protection rules: required reviewers, wait timers, branch restrictions.',
    explanation:'**Environments** add governance to deployments. Protection rules: **Required reviewers**: named users/teams must approve before job runs. **Wait timer**: delay between trigger and deploy. **Deployment branches**: only specific branches can deploy to this env. Combine with environment secrets — production secrets only available to jobs targeting the production environment.',
    example:`# Workflow using environment:
jobs:
  deploy-production:
    environment:
      name: production
      url: https://myapp.com    # shown in GitHub UI

    runs-on: ubuntu-latest
    steps:
    - uses: aws-actions/configure-aws-credentials@v4
      with:
        # Uses ENVIRONMENT secret (not repo secret):
        role-to-assume: \${{ secrets.PROD_DEPLOY_ROLE }}
        aws-region: us-east-1

    - run: ./deploy.sh production

# Configure in: Settings → Environments → production
# Add: Required reviewers: [alice, ops-team]
# Branch restriction: only 'main' can deploy here`,
    interviewTip:'Environments + OIDC + required reviewers = production-safe deployment workflow. The approval appears in the GitHub PR/Actions UI — reviewer sees what will deploy and approves/rejects.'
  },
  {
    id:'gh-009', topic:'github', category:'Caching', difficulty:2, isInterview:false,
    q:'How do you cache dependencies in GitHub Actions to speed up workflows?',
    a:'actions/cache saves and restores directories. Use hash of lock file as cache key for automatic invalidation.',
    explanation:'`actions/cache` saves specified paths to GitHub\'s cache storage (10GB limit). Cache key determines when to restore vs create new. **Cache hit**: directory restored, skip install. **Cache miss**: install runs, directory saved. Use `hashFiles` with your lock file as key — cache invalidates automatically when dependencies change. `restore-keys` provides fallback keys.',
    example:`steps:
- uses: actions/checkout@v4

# Cache Node modules:
- uses: actions/cache@v4
  with:
    path: ~/.npm
    key: \${{ runner.os }}-node-\${{ hashFiles('**/package-lock.json') }}
    restore-keys: \${{ runner.os }}-node-

- run: npm ci  # fast if cache hit

# Or use setup-node's built-in cache:
- uses: actions/setup-node@v4
  with:
    node-version: '20'
    cache: 'npm'   # built-in caching!

# Python:
- uses: actions/setup-python@v5
  with:
    python-version: '3.12'
    cache: 'pip'`
  },
  {
    id:'gh-010', topic:'github', category:'Reusable', difficulty:3, isInterview:true,
    q:'What are reusable workflows and how do they differ from composite actions?',
    a:'Reusable workflows: entire workflow files called from other workflows. Composite actions: reusable groups of steps within a job.',
    explanation:'**Composite action** (`.github/actions/`): combines steps, used as a single step within a job, can\'t have its own jobs. **Reusable workflow** (`.github/workflows/`): entire workflow with jobs, triggered with `workflow_call`, runs as a separate workflow. Use reusable workflows for: complex multi-job pipelines shared across repos (deploy pipeline, security scan). Use composite actions for: shared step sequences within a job.',
    example:`# Reusable workflow (deploy.yml):
on:
  workflow_call:
    inputs:
      environment:
        required: true
        type: string
    secrets:
      deploy-token:
        required: true

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
    - run: ./deploy.sh \${{ inputs.environment }}
      env:
        TOKEN: \${{ secrets.deploy-token }}

# Caller workflow:
jobs:
  deploy-staging:
    uses: myorg/shared-workflows/.github/workflows/deploy.yml@main
    with:
      environment: staging
    secrets:
      deploy-token: \${{ secrets.STAGING_TOKEN }}`
  },
  {
    id:'gh-011', topic:'github', category:'Docker', difficulty:3, isInterview:true,
    q:'How do you build and push multi-platform Docker images with GitHub Actions?',
    a:'Use docker/build-push-action with buildx and QEMU for linux/amd64 + linux/arm64 builds.',
    explanation:'Multi-platform images are essential for ARM support (Apple Silicon developers, AWS Graviton). Docker Buildx with QEMU emulation allows cross-platform builds. Push a manifest list so `docker pull` automatically gets the right architecture. `cache-from: type=gha` uses GitHub Actions cache for faster builds.',
    example:`steps:
- uses: actions/checkout@v4

- name: Set up QEMU (cross-platform)
  uses: docker/setup-qemu-action@v3

- name: Set up Buildx
  uses: docker/setup-buildx-action@v3

- name: Login to registry
  uses: docker/login-action@v3
  with:
    registry: ghcr.io
    username: \${{ github.actor }}
    password: \${{ secrets.GITHUB_TOKEN }}

- name: Build and push
  uses: docker/build-push-action@v6
  with:
    context: .
    platforms: linux/amd64,linux/arm64
    push: true
    tags: ghcr.io/myorg/myapp:\${{ github.sha }}
    cache-from: type=gha
    cache-to: type=gha,mode=max`
  },
  {
    id:'gh-012', topic:'github', category:'Security', difficulty:3, isInterview:true,
    q:'What are GitHub Actions security best practices?',
    a:'Pin actions to SHA, minimal permissions, no self-hosted runners for public repos, OIDC over secrets, review third-party actions.',
    explanation:'Security checklist: (1) **Pin actions to commit SHA** — `@v4` is mutable (tag can move), `@sha` is immutable. (2) **Minimal permissions** — `permissions: contents: read` at top, only what\'s needed. (3) **No self-hosted runners for public repos** — untrusted code runs on your infrastructure. (4) **OIDC over stored credentials**. (5) **Audit third-party actions** before using. (6) **Security scanning** in workflows (CodeQL, Dependabot, Trivy).',
    example:`name: Secure CI

permissions:
  contents: read    # minimal default

jobs:
  build:
    permissions:
      contents: read
      packages: write   # only for this job
    runs-on: ubuntu-latest
    steps:
    # Pin to SHA, not tag:
    - uses: actions/checkout@692973e754b5e8b4a4987c03af04b3b5da1be87d

    # Security scan:
    - name: Run Trivy
      uses: aquasecurity/trivy-action@af135aafa0ab6a1b0b3e9e7df38cbed92e71a85f
      with:
        image-ref: 'myapp:latest'
        severity: 'HIGH,CRITICAL'
        exit-code: '1'   # fail if vulns found`
  },
  {
    id:'gh-013', topic:'github', category:'Self-hosted', difficulty:3, isInterview:false,
    q:'When would you use self-hosted runners vs GitHub-hosted runners?',
    a:'Self-hosted: private network access, custom hardware (GPU/ARM), cost savings at scale, persistent tooling. GitHub-hosted: easy, no maintenance, clean.',
    explanation:'**GitHub-hosted** (ubuntu-latest, windows-latest, macos-latest): managed by GitHub, fresh VM per job, no maintenance. 2000-3000 MB/s bandwidth, 7GB RAM, 2-core. **Self-hosted**: your own VMs/containers. Use when: need access to private network (internal DB/registry), require specific hardware (GPU for ML, high memory), running thousands of jobs (cost), persistent caches.',
    example:`# Self-hosted runner in Kubernetes (Actions Runner Controller):
# Install ARC (Actions Runner Controller):
helm install arc oci://ghcr.io/actions/actions-runner-controller-charts/gha-runner-scale-set-controller

# Runner scale set:
helm install arc-runner-set oci://ghcr.io/actions/actions-runner-controller-charts/gha-runner-scale-set \
  --set githubConfigUrl=https://github.com/myorg/myrepo \
  --set githubConfigSecret.github_token="$GITHUB_PAT"

# In workflow:
runs-on: arc-runner-set   # use ARC runner`
  },
  {
    id:'gh-014', topic:'github', category:'Advanced', difficulty:4, isInterview:false,
    q:'How do you pass data between jobs using outputs in GitHub Actions?',
    a:'Define outputs in a step, declare job outputs, reference in dependent job via needs.jobname.outputs.key',
    explanation:'Jobs are isolated — no shared filesystem. Pass data between jobs using outputs. Step captures value → job declares output → downstream job reads via `needs`. Outputs are strings. For files: use `actions/upload-artifact` + `actions/download-artifact`.',
    example:`jobs:
  build:
    runs-on: ubuntu-latest
    outputs:
      image-tag: \${{ steps.tag.outputs.tag }}   # declare job output

    steps:
    - id: tag
      run: |
        TAG="\${{ github.sha }}"
        echo "tag=\${TAG}" >> "$GITHUB_OUTPUT"   # set step output

  deploy:
    needs: build
    runs-on: ubuntu-latest
    steps:
    - name: Deploy
      run: |
        IMAGE="myapp:\${{ needs.build.outputs.image-tag }}"
        kubectl set image deployment/app app="$IMAGE"`
  },
  {
    id:'gh-015', topic:'github', category:'Advanced', difficulty:4, isInterview:true,
    q:'How do you implement GitOps deployment with GitHub Actions and ArgoCD/Flux?',
    a:'Workflow updates manifests in a separate config repo. ArgoCD/Flux detects the change and syncs to the cluster. Pull-based, secure.',
    explanation:'GitOps with GitHub Actions: (1) CI workflow builds + pushes Docker image. (2) Workflow updates Kubernetes manifests in a "config repo" (update image tag). (3) ArgoCD/Flux monitors config repo and pulls changes to the cluster. Benefits: cluster credentials NOT in CI, audit trail in Git, easy rollback via git revert. No `kubectl` in CI — more secure.',
    example:`# CI workflow: build + update config repo
jobs:
  build-and-update:
    steps:
    - name: Build and push image
      run: docker build -t myapp:\${{ github.sha }} . && docker push ...

    - name: Update manifest in config repo
      uses: actions/checkout@v4
      with:
        repository: myorg/k8s-config
        token: \${{ secrets.CONFIG_REPO_PAT }}
        path: config-repo

    - name: Update image tag
      run: |
        cd config-repo
        sed -i "s|image: myapp:.*|image: myapp:\${{ github.sha }}|" apps/myapp/deployment.yaml
        git commit -am "chore: update myapp to \${{ github.sha }}"
        git push
    # ArgoCD detects config-repo change and deploys automatically`
  },
];

// ── GITHUB ACTIONS CHEATSHEET ───────────────────────────
const GITHUB_CHEAT = [
  { title:'Workflow Structure', color:'#79c0ff', items:[
    {cmd:'on: push: branches: [main]',              desc:'Trigger on push to main'},
    {cmd:'on: pull_request: types: [opened, synchronize]', desc:'Trigger on PR events'},
    {cmd:'on: schedule: - cron: "0 2 * * *"',       desc:'Daily at 2 AM (cron)'},
    {cmd:'on: workflow_dispatch: inputs:',           desc:'Manual trigger with inputs'},
    {cmd:'on: workflow_call:',                       desc:'Reusable workflow trigger'},
  ]},
  { title:'Jobs & Steps', color:'#4d9fff', items:[
    {cmd:'runs-on: ubuntu-latest',                  desc:'GitHub-hosted Ubuntu runner'},
    {cmd:'needs: [test, build]',                    desc:'Job dependencies (sequential)'},
    {cmd:'if: github.ref == "refs/heads/main"',     desc:'Conditional job execution'},
    {cmd:'uses: actions/checkout@v4',               desc:'Checkout repository'},
    {cmd:'run: |',                                  desc:'Multi-line shell command'},
    {cmd:'env: KEY: ${{ secrets.MY_SECRET }}',      desc:'Inject secret as env var'},
  ]},
  { title:'Matrix & Caching', color:'#3dff7a', items:[
    {cmd:'strategy: matrix: node: [18, 20]',        desc:'Matrix build'},
    {cmd:'fail-fast: false',                        desc:'Continue matrix on one failure'},
    {cmd:'uses: actions/cache@v4',                  desc:'Cache dependencies'},
    {cmd:'key: ${{ hashFiles("package-lock.json") }}', desc:'Cache key from lock file'},
    {cmd:'uses: actions/upload-artifact@v4',        desc:'Upload build artifacts'},
  ]},
  { title:'Security', color:'#ff8c42', items:[
    {cmd:'permissions: contents: read',             desc:'Minimal permissions'},
    {cmd:'permissions: id-token: write',            desc:'Required for OIDC'},
    {cmd:'environment: production',                 desc:'Use environment (with gates)'},
    {cmd:'${{ secrets.MY_SECRET }}',                desc:'Reference a secret'},
    {cmd:'${{ github.actor }} / ${{ github.sha }}', desc:'Built-in context values'},
  ]},
  { title:'Docker', color:'#2496ed', items:[
    {cmd:'uses: docker/setup-buildx-action@v3',     desc:'Enable Docker Buildx'},
    {cmd:'uses: docker/build-push-action@v6',       desc:'Build and push image'},
    {cmd:'platforms: linux/amd64,linux/arm64',      desc:'Multi-platform build'},
    {cmd:'cache-from: type=gha',                    desc:'Use GHA cache for Docker'},
    {cmd:'tags: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}:${{ github.sha }}', desc:'Tag with git SHA'},
  ]},
];

// Export to window scope for dynamic script loading
window.GITHUB_CARDS = GITHUB_CARDS;
window.GITHUB_CHEAT = GITHUB_CHEAT;
