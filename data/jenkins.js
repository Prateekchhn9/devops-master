// ═══════════════════════════════════════════════════════
// JENKINS.JS — 40 verified cards, Beginner → Expert
// ═══════════════════════════════════════════════════════

const JENKINS_CARDS = [

  {
    id:'jk-001', topic:'jenkins', category:'Basics', difficulty:1, isInterview:true,
    q:'What is Jenkins and what is it used for?',
    a:'Open-source CI/CD automation server. Automates: build, test, deploy pipelines. Triggered by code commits.',
    explanation:'Jenkins automates the software delivery process. When code is pushed, Jenkins: fetches the code, builds it, runs tests, analyses code quality, creates artifacts, and deploys to environments. It orchestrates these steps via **Pipelines** (Jenkinsfile). Over 1800 plugins extend functionality. Jenkins is the most widely-deployed CI/CD tool, though GitHub Actions and GitLab CI are growing.',
    example:`# Jenkins role in CI/CD:
Code push → Jenkins triggered
→ Checkout code (git)
→ Build (maven/gradle/npm)
→ Unit tests
→ Code coverage check
→ Static analysis (SonarQube)
→ Docker build + push
→ Deploy to staging
→ Integration tests
→ Deploy to production`,
    interviewTip:'Know: Jenkins master/agent architecture, Jenkinsfile as code, Blue Ocean UI, shared libraries, multibranch pipelines. Compare with GitHub Actions: Jenkins = self-hosted, plugin ecosystem, mature; GH Actions = cloud-native, simpler, YAML.'
  },
  {
    id:'jk-002', topic:'jenkins', category:'Basics', difficulty:1, isInterview:true,
    q:'What is a Jenkinsfile and what are the two pipeline syntax types?',
    a:'Jenkinsfile: pipeline definition as code, stored in repo. Two types: Declarative (structured, recommended) and Scripted (Groovy, flexible).',
    explanation:'**Declarative pipeline**: structured, opinionated syntax with `pipeline {}` block. Easier to read, built-in validation, better IDE support. Recommended for most use cases. **Scripted pipeline**: full Groovy code inside `node {}` blocks. More flexible but harder to read. Declarative can embed `script {}` blocks for complex Groovy when needed.',
    example:`// Declarative Pipeline (recommended):
pipeline {
  agent any
  stages {
    stage('Build') {
      steps {
        sh 'mvn clean package'
      }
    }
    stage('Test') {
      steps {
        sh 'mvn test'
      }
    }
  }
  post {
    failure {
      slackSend message: "Build failed: \${env.JOB_NAME}"
    }
  }
}`,
    interviewTip:'Always use Declarative unless you have a specific reason for Scripted. Jenkinsfile in the repo = pipeline as code — version controlled, reviewable, reproducible.'
  },
  {
    id:'jk-003', topic:'jenkins', category:'Pipeline', difficulty:2, isInterview:true,
    q:'Explain the main sections of a Declarative Jenkinsfile.',
    a:'pipeline: root block. agent: where to run. stages/stage/steps: ordered work. post: cleanup/notifications. environment: vars. options: timeouts/retries.',
    explanation:'**pipeline**: root block. **agent**: where to run (any, none, specific label, docker image). **stages**: ordered groups of work. **stage**: named phase. **steps**: actual commands. **post**: runs after pipeline (always, success, failure, unstable). **environment**: define env vars. **options**: pipeline-wide settings (timeout, retry, skipStagesAfterUnstable). **parameters**: user input at trigger time. **when**: conditional stage execution.',
    example:`pipeline {
  agent { label 'linux' }
  options {
    timeout(time: 30, unit: 'MINUTES')
    buildDiscarder(logRotator(numToKeepStr: '10'))
  }
  environment {
    APP_NAME = 'myapp'
    REGISTRY = 'registry.example.com'
  }
  stages {
    stage('Build') { steps { sh './build.sh' } }
    stage('Deploy Prod') {
      when { branch 'main' }
      steps { sh './deploy.sh' }
    }
  }
  post {
    always   { cleanWs() }
    failure  { mail to: 'ops@example.com', subject: 'FAILED: \${env.JOB_NAME}' }
    success  { echo 'Pipeline succeeded!' }
  }
}`
  },
  {
    id:'jk-004', topic:'jenkins', category:'Pipeline', difficulty:2, isInterview:false,
    q:'What are Jenkins agents and how do you configure them?',
    a:'Agents run pipeline steps. Types: any (master/any available), label (specific node), docker (container), kubernetes (K8s pod).',
    explanation:'The **master** (controller) schedules jobs. **Agents** (nodes) execute them. Benefits: run builds in parallel, use specialised environments (Java agent, Python agent, Docker agent). **docker agent**: runs steps in a container — clean, isolated, no software on the node. **kubernetes agent**: spins up a pod per build — elastic, auto-scaling.',
    example:`// Global agent:
pipeline {
  agent { label 'docker-agent' }
  ...
}

// Per-stage Docker agent:
pipeline {
  agent none    // no global agent
  stages {
    stage('Build Java') {
      agent { docker { image 'maven:3.9-eclipse-temurin-17' } }
      steps { sh 'mvn package' }
    }
    stage('Build Docker') {
      agent { label 'docker-builder' }
      steps { sh 'docker build -t myapp .' }
    }
  }
}`
  },
  {
    id:'jk-005', topic:'jenkins', category:'Pipeline', difficulty:2, isInterview:true,
    q:'How do you handle credentials securely in Jenkins pipelines?',
    a:'Use Jenkins Credentials store + withCredentials block. Never hardcode secrets. Types: Username/Password, Secret Text, SSH Key, Certificate.',
    explanation:'Jenkins Credentials plugin stores secrets encrypted. **withCredentials**: binds credentials to environment variables only within the block scope — credentials are masked in logs. Never use `echo $SECRET` or `sh "command $SECRET"` (visible in logs). Use `sh(script: "...")` or pass as files. Credentials can be scoped: global, folder, pipeline.',
    example:`pipeline {
  stages {
    stage('Deploy') {
      steps {
        // Username + Password:
        withCredentials([usernamePassword(
          credentialsId: 'docker-registry',
          usernameVariable: 'DOCKER_USER',
          passwordVariable: 'DOCKER_PASS'
        )]) {
          sh 'docker login -u $DOCKER_USER -p $DOCKER_PASS registry.io'
        }

        // SSH Key:
        withCredentials([sshUserPrivateKey(
          credentialsId: 'deploy-key',
          keyFileVariable: 'SSH_KEY'
        )]) {
          sh 'ssh -i $SSH_KEY user@server ./deploy.sh'
        }
      }
    }
  }
}`,
    interviewTip:'Credentials are masked in console output. Never print them with echo or set +x. Vault integration (HashiCorp Vault plugin) for dynamic secrets. AWS credentials: use IAM roles on EC2 agents instead of stored keys.'
  },
  {
    id:'jk-006', topic:'jenkins', category:'Pipeline', difficulty:3, isInterview:false,
    q:'How do you run pipeline stages in parallel?',
    a:'Use parallel inside a stage. Each branch runs concurrently on available agents.',
    explanation:'`parallel` block inside a `stage` runs multiple named branches simultaneously. Each branch needs its own agent (or inherits). Great for: running tests across multiple platforms, parallel integration tests, fan-out deployments. `failFast: true` aborts all branches if one fails.',
    example:`stage('Test in Parallel') {
  parallel {
    stage('Unit Tests') {
      agent { docker { image 'node:20' } }
      steps {
        sh 'npm test'
        junit 'test-results/*.xml'
      }
    }
    stage('Integration Tests') {
      agent { docker { image 'node:20' } }
      steps {
        sh 'npm run test:integration'
      }
    }
    stage('Lint') {
      agent { docker { image 'node:20' } }
      steps { sh 'npm run lint' }
    }
  }
  // All 3 run concurrently!
}`
  },
  {
    id:'jk-007', topic:'jenkins', category:'Pipeline', difficulty:3, isInterview:true,
    q:'What is a Jenkins Shared Library and why is it important?',
    a:'Shared Library: reusable Groovy code (functions, pipeline templates) shared across multiple Jenkinsfiles. Avoids copy-pasting pipeline code.',
    explanation:'Shared Libraries are stored in a separate Git repo and loaded into Jenkinsfiles. They contain: **vars/**: global variables and functions (callable from Jenkinsfiles). **src/**: Groovy classes. **resources/**: config files. This enables: centralised pipeline logic (update in one place), enforced standards, complex Groovy abstracted away from developers.',
    example:`// In shared library repo (vars/deployApp.groovy):
def call(String appName, String env) {
  stage("Deploy \${appName} to \${env}") {
    sh """
      kubectl set image deployment/\${appName} \\
        \${appName}=registry/\${appName}:\${BUILD_NUMBER} \\
        -n \${env}
    """
  }
}

// In Jenkinsfile:
@Library('my-shared-lib') _

pipeline {
  agent any
  stages {
    stage('Deploy') {
      steps {
        deployApp('myapp', 'production')  // calls shared lib
      }
    }
  }
}`,
    interviewTip:'Shared libraries are the path to mature, enterprise Jenkins. They allow the platform team to maintain pipeline standards. Configure in Jenkins → Manage Jenkins → Configure System → Global Pipeline Libraries.'
  },
  {
    id:'jk-008', topic:'jenkins', category:'Jobs', difficulty:2, isInterview:true,
    q:'What is a Jenkins Multibranch Pipeline?',
    a:'Auto-discovers branches and PRs in a repo and creates a pipeline for each. Jenkinsfile must exist in the branch.',
    explanation:'Multibranch Pipeline scans a Git repository and automatically creates a pipeline job for each branch that contains a `Jenkinsfile`. When a new branch is pushed, a job is created. When a branch is deleted, the job is deleted. Branch-specific behaviour via `when { branch "main" }`. Pull Request support (GitHub/GitLab branch source plugins) runs CI on PRs before merge.',
    example:`// Jenkinsfile with branch-specific stages:
pipeline {
  agent any
  stages {
    stage('Build & Test') {
      steps { sh 'make test' }
    }
    stage('Deploy Staging') {
      when { branch 'develop' }
      steps { sh 'deploy.sh staging' }
    }
    stage('Deploy Production') {
      when { branch 'main' }
      input { message 'Deploy to production?' }
      steps { sh 'deploy.sh production' }
    }
    stage('Preview') {
      when { changeRequest() }   // PR only
      steps { sh 'deploy.sh preview-\${CHANGE_ID}' }
    }
  }
}`,
    interviewTip:'Multibranch Pipeline + GitHub branch source plugin = full GitOps-style CI where every branch and PR gets a pipeline automatically. Organisation Folder scans all repos in a GitHub org.'
  },
  {
    id:'jk-009', topic:'jenkins', category:'Architecture', difficulty:3, isInterview:true,
    q:'Explain Jenkins master-agent architecture. What should run on the master?',
    a:'Master: scheduling, UI, configuration, build history. Agents: execute builds. Master should NOT run builds in production.',
    explanation:'**Master (Controller)**: orchestrates, stores configs/job history, serves UI, dispatches jobs. Running builds on the master is a security risk (malicious code accesses Jenkins internals). **Agents**: labelled, can run multiple executors in parallel. Static agents (always connected) vs dynamic agents (cloud/Docker/K8s, spun up per build). **Kubernetes agent**: most scalable — pod per build, auto-scaling, clean environment.',
    example:`# Agent labels for specialisation:
[linux-docker]   - Docker builds
[java11]         - Java 11 builds
[maven3]         - Maven projects
[deploy-prod]    - Production deployment access

# In Jenkinsfile:
agent { label 'linux-docker' }

# Kubernetes agent (JCasC):
jenkins:
  clouds:
  - kubernetes:
      name: kubernetes
      templates:
      - label: kube-agent
        containers:
        - name: jnlp
          image: jenkins/inbound-agent:latest`
  },
  {
    id:'jk-010', topic:'jenkins', category:'Architecture', difficulty:3, isInterview:true,
    q:'What is Jenkins Configuration as Code (JCasC)?',
    a:'YAML-based plugin to define entire Jenkins configuration (plugins, credentials, agents, tools, security) as code. Reproducible, version-controlled.',
    explanation:'**JCasC** (Configuration as Code plugin) lets you define Jenkins configuration in a YAML file instead of clicking through the UI. This makes Jenkins: reproducible (recreate from scratch from YAML), version-controlled (config in Git), auditable. Combined with Helm chart for Kubernetes deployment. Key sections: jenkins (system config), credentials, tool configurations, security.',
    example:`# jenkins.yaml (JCasC):
jenkins:
  systemMessage: "Configured by JCasC"
  numExecutors: 0     # no builds on master
  securityRealm:
    local:
      allowsSignup: false
  authorizationStrategy: loggedInUsersCanDoAnything

credentials:
  system:
    domainCredentials:
    - credentials:
      - usernamePassword:
          id: docker-hub
          username: myuser
          password: \${DOCKER_HUB_TOKEN}  # from env var

tool:
  git:
    installations:
    - name: Default
      home: /usr/bin/git`
  },
  {
    id:'jk-011', topic:'jenkins', category:'Best Practices', difficulty:3, isInterview:true,
    q:'What are Jenkins pipeline best practices?',
    a:'Jenkinsfile in repo (pipeline as code), minimal master, credentials in store, shared libraries, timeouts, parallel where possible, notification on failure.',
    explanation:'Best practices: (1) Jenkinsfile in repo — version controlled, PR-reviewed. (2) No builds on master. (3) Use Docker agents for isolation. (4) Set timeouts to prevent hung builds. (5) `cleanWs()` in post-always. (6) Store secrets in credentials store, never in code. (7) Shared libraries for common functions. (8) Parallel stages for speed. (9) Fail fast. (10) Notifications on failure.',
    example:`pipeline {
  options {
    timeout(time: 30, unit: 'MINUTES')  // don't hang forever
    buildDiscarder(logRotator(numToKeepStr: '20'))  // save disk
    disableConcurrentBuilds()   // prevent parallel runs on same branch
  }
  agent { docker { image 'node:20-alpine' } }  // clean env
  stages {
    stage('CI') {
      steps {
        sh 'npm ci'    // not npm install - reproducible
        sh 'npm test'
      }
    }
  }
  post {
    always  { cleanWs() }   // clean workspace
    failure { slackSend channel: '#alerts', message: "FAILED: \${env.JOB_NAME} #\${env.BUILD_NUMBER}" }
  }
}`
  },
  {
    id:'jk-012', topic:'jenkins', category:'Advanced', difficulty:4, isInterview:false,
    q:'How do you implement an approval gate in a Jenkins pipeline?',
    a:'Use input step: pauses pipeline and waits for human approval. Can specify approvers.',
    explanation:'`input` pauses the pipeline and displays a prompt in the Jenkins UI. Only resumes when a user clicks Approve. Specify `submitter` to restrict who can approve. Set a `timeout` to auto-abort if no approval within a time limit. Commonly used before production deployments — the "push to prod" gate.',
    example:`stage('Deploy to Production') {
  when { branch 'main' }
  steps {
    // Gate: wait for manual approval
    timeout(time: 24, unit: 'HOURS') {
      input(
        message: 'Deploy version \${env.BUILD_NUMBER} to production?',
        submitter: 'alice,bob,ops-team',  // only these can approve
        parameters: [
          choice(
            name: 'DEPLOY_TYPE',
            choices: ['rolling', 'blue-green'],
            description: 'Deployment strategy'
          )
        ]
      )
    }
    sh './deploy.sh production \${env.BUILD_NUMBER}'
  }
}`
  },
  {
    id:'jk-013', topic:'jenkins', category:'Advanced', difficulty:4, isInterview:false,
    q:'What is the Jenkins Job DSL plugin and how does it compare to Pipelines?',
    a:'Job DSL: Groovy DSL to programmatically create/manage Jenkins jobs. Good for generating many similar jobs. Pipelines (Jenkinsfile) replaced most Job DSL use cases.',
    explanation:'**Job DSL** (seed jobs): Groovy scripts that create and configure Jenkins jobs. Useful for: generating 10+ similar jobs programmatically, managing complex job configurations as code before Declarative Pipelines existed. **Pipelines** (Jenkinsfile): define the pipeline logic inside the repo. Now the standard. Today: Job DSL is less common — use multibranch pipelines for auto-discovery, and GitHub Organisation folders.',
    example:`// Job DSL script (run in seed job):
pipelineJob('deploy-app') {
  triggers {
    scm('H/5 * * * *')   // poll every 5 min
  }
  definition {
    cpsScm {
      scm {
        git {
          remote { url('https://github.com/org/app.git') }
          branch('*/main')
        }
      }
      scriptPath('Jenkinsfile')
    }
  }
}`
  },
  {
    id:'jk-014', topic:'jenkins', category:'Integration', difficulty:3, isInterview:false,
    q:'How do you integrate Jenkins with GitHub for automated triggers?',
    a:'GitHub plugin + Webhook: GitHub sends POST to Jenkins when push/PR. Or poll SCM (less preferred).',
    explanation:'Two approaches: (1) **Webhook** (preferred): GitHub sends HTTP POST to Jenkins URL when events occur (push, PR). Fast, no polling. Requires Jenkins to be publicly accessible or use ngrok/GitHub App. (2) **SCM polling**: Jenkins polls GitHub every N minutes (`H/5 * * * *`). Simpler but slower and wastes resources. GitHub App authentication is the modern, secure approach.',
    example:`# GitHub webhook setup:
# GitHub repo → Settings → Webhooks → Add webhook
# Payload URL: https://jenkins.company.com/github-webhook/
# Content type: application/json
# Events: Push events, Pull requests

# Jenkinsfile trigger:
pipeline {
  triggers {
    githubPush()        // webhook trigger
    // Or polling:
    pollSCM('H/5 * * * *')
  }
  ...
}

# Better: Multibranch Pipeline with
# GitHub Branch Source plugin handles this automatically`
  },
  {
    id:'jk-015', topic:'jenkins', category:'Advanced', difficulty:4, isInterview:true,
    q:'How do you implement a complete CI/CD pipeline in Jenkins for a containerised app?',
    a:'Checkout → Build → Test → Docker build → Push → Deploy to staging → Integration test → Deploy to prod (with approval)',
    explanation:'Full pipeline stages: (1) Checkout code. (2) Build app (compile, dependencies). (3) Unit tests + code coverage. (4) Static analysis (SonarQube). (5) Build Docker image. (6) Push to registry with SHA tag. (7) Deploy to staging (kubectl). (8) Integration/smoke tests. (9) Approval gate. (10) Deploy to production. (11) Post-deploy tests. (12) Notify Slack/Teams.',
    example:`pipeline {
  agent { label 'docker' }
  environment {
    IMAGE = "registry.io/myapp:\${env.GIT_COMMIT[0..7]}"
  }
  stages {
    stage('Test')  { steps { sh 'npm test' } }
    stage('Build') { steps { sh "docker build -t \${IMAGE} ." } }
    stage('Push')  {
      steps {
        withCredentials([...]) {
          sh "docker push \${IMAGE}"
        }
      }
    }
    stage('Deploy Staging') {
      steps { sh "kubectl set image deploy/app app=\${IMAGE} -n staging" }
    }
    stage('Smoke Test') {
      steps { sh 'curl -f https://staging.app.io/health' }
    }
    stage('Deploy Prod') {
      input { message 'Approve production deploy?' }
      steps { sh "kubectl set image deploy/app app=\${IMAGE} -n prod" }
    }
  }
  post {
    failure { slackSend color: 'danger', message: "Pipeline failed: \${env.JOB_URL}" }
  }
}`,
    interviewTip:'Key: use git SHA tag (not latest) for immutable deployments, approval gate before prod, smoke tests after deploy, always notify on failure. Mention: Blue-green or canary deployment strategies.'
  },
];

// ── JENKINS CHEATSHEET ──────────────────────────────────
const JENKINS_CHEAT = [
  { title:'Pipeline Basics', color:'#d33833', items:[
    {cmd:'pipeline { agent any; stages { stage("Build") { steps { sh "make" } } } }', desc:'Minimal declarative pipeline'},
    {cmd:'agent { docker { image "node:20" } }',    desc:'Docker agent'},
    {cmd:'agent { label "linux-docker" }',          desc:'Specific agent label'},
    {cmd:'when { branch "main" }',                  desc:'Run stage only on main'},
    {cmd:'when { changeRequest() }',                desc:'Run only on PRs'},
  ]},
  { title:'Steps', color:'#ff8c42', items:[
    {cmd:'sh "command"',                            desc:'Run shell command'},
    {cmd:'sh(script: "cmd", returnStdout: true)',   desc:'Capture command output'},
    {cmd:'echo "message"',                          desc:'Print message'},
    {cmd:'checkout scm',                            desc:'Checkout repo'},
    {cmd:'stash name: "artifacts", includes: "dist/**"', desc:'Save files between stages'},
    {cmd:'unstash "artifacts"',                     desc:'Restore stashed files'},
  ]},
  { title:'Credentials', color:'#ffd43b', items:[
    {cmd:'withCredentials([usernamePassword(credentialsId: "id", usernameVariable: "U", passwordVariable: "P")])', desc:'Username + password'},
    {cmd:'withCredentials([string(credentialsId: "token", variable: "TOKEN")])', desc:'Secret text'},
    {cmd:'withCredentials([sshUserPrivateKey(credentialsId: "key", keyFileVariable: "KEY")])', desc:'SSH key'},
  ]},
  { title:'Post / Notifications', color:'#4ecdc4', items:[
    {cmd:'post { always { cleanWs() } }',           desc:'Always clean workspace'},
    {cmd:'post { failure { slackSend ... } }',      desc:'Notify on failure'},
    {cmd:'junit "test-results/**/*.xml"',           desc:'Publish test results'},
    {cmd:'archiveArtifacts "dist/**"',              desc:'Archive build artifacts'},
    {cmd:'publishHTML target: [...]',               desc:'Publish HTML report'},
  ]},
  { title:'Advanced', color:'#b066ff', items:[
    {cmd:'parallel { stage("A") {...} stage("B") {...} }', desc:'Parallel stages'},
    {cmd:'input message: "Approve?", submitter: "ops"',    desc:'Manual approval gate'},
    {cmd:'timeout(time: 30, unit: "MINUTES") { ... }',     desc:'Timeout block'},
    {cmd:'retry(3) { sh "flaky-command" }',                desc:'Retry on failure'},
    {cmd:'@Library("shared-lib") _',                       desc:'Import shared library'},
  ]},
];

// Export to window scope for dynamic script loading
window.JENKINS_CARDS = JENKINS_CARDS;
window.JENKINS_CHEAT = JENKINS_CHEAT;
