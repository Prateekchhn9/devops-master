/* ═══════════════════════════════════════════════════════
   APP.JS — Topic registry, URL routing, global init
═══════════════════════════════════════════════════════ */

// ── TOPIC REGISTRY ───────────────────────────────────
const TOPICS = {
  linux: {
    key: 'linux', label: 'Linux', icon: '🐧',
    color: '#3dff7a', rgb: '61,255,122',
    desc: 'Core commands, permissions, processes, scripting',
    dataVar: 'LINUX_CARDS', cheatVar: 'LINUX_CHEAT',
    scripts: ['data/linux.js'],
  },
  docker: {
    key: 'docker', label: 'Docker', icon: '🐳',
    color: '#2496ed', rgb: '36,150,237',
    desc: 'Images, containers, Compose, networking, production',
    dataVar: 'DOCKER_CARDS', cheatVar: 'DOCKER_CHEAT',
    scripts: ['data/docker.js'],
  },
  kubernetes: {
    key: 'kubernetes', label: 'Kubernetes', icon: '☸️',
    color: '#326ce5', rgb: '50,108,229',
    desc: 'Pods, deployments, services, RBAC, Helm',
    dataVar: 'K8S_CARDS', cheatVar: 'K8S_CHEAT',
    scripts: ['data/kubernetes.js'],
  },
  git: {
    key: 'git', label: 'Git', icon: '🌿',
    color: '#f05032', rgb: '240,80,50',
    desc: 'Branching, merging, rebasing, workflows',
    dataVar: 'GIT_CARDS', cheatVar: 'GIT_CHEAT',
    scripts: ['data/git.js'],
  },
  shell: {
    key: 'shell', label: 'Shell Scripting', icon: '📜',
    color: '#4ecdc4', rgb: '78,205,196',
    desc: 'Bash scripting, automation, cron, functions',
    dataVar: 'SHELL_CARDS', cheatVar: 'SHELL_CHEAT',
    scripts: ['data/shell.js'],
  },
  python: {
    key: 'python', label: 'Python for DevOps', icon: '🐍',
    color: '#ffd43b', rgb: '255,212,59',
    desc: 'Automation, APIs, Boto3, Fabric, scripting',
    dataVar: 'PYTHON_CARDS', cheatVar: 'PYTHON_CHEAT',
    scripts: ['data/python.js'],
  },
  aws: {
    key: 'aws', label: 'AWS', icon: '☁️',
    color: '#ff9900', rgb: '255,153,0',
    desc: 'EC2, S3, IAM, VPC, Lambda, EKS, RDS',
    dataVar: 'AWS_CARDS', cheatVar: 'AWS_CHEAT',
    scripts: ['data/aws.js'],
  },
  terraform: {
    key: 'terraform', label: 'Terraform', icon: '🏗️',
    color: '#7b42bc', rgb: '123,66,188',
    desc: 'HCL, providers, state, modules, workspaces',
    dataVar: 'TERRAFORM_CARDS', cheatVar: 'TERRAFORM_CHEAT',
    scripts: ['data/terraform.js'],
  },
  ansible: {
    key: 'ansible', label: 'Ansible', icon: '⚙️',
    color: '#ee0000', rgb: '238,0,0',
    desc: 'Playbooks, roles, inventory, variables, vault',
    dataVar: 'ANSIBLE_CARDS', cheatVar: 'ANSIBLE_CHEAT',
    scripts: ['data/ansible.js'],
  },
  jenkins: {
    key: 'jenkins', label: 'Jenkins', icon: '🤖',
    color: '#d33833', rgb: '211,56,51',
    desc: 'Pipelines, jobs, plugins, CI/CD, groovy',
    dataVar: 'JENKINS_CARDS', cheatVar: 'JENKINS_CHEAT',
    scripts: ['data/jenkins.js'],
  },
  github: {
    key: 'github', label: 'GitHub Actions', icon: '🔄',
    color: '#79c0ff', rgb: '121,192,255',
    desc: 'Workflows, jobs, actions, secrets, CI/CD',
    dataVar: 'GITHUB_CARDS', cheatVar: 'GITHUB_CHEAT',
    scripts: ['data/github-actions.js'],
  },
};

// ── URL PARAMS ───────────────────────────────────────
function getParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

// ── APPLY TOPIC ACCENT ───────────────────────────────
function applyTopicAccent(topic) {
  if (!topic) return;
  const root = document.documentElement;
  root.style.setProperty('--accent',     topic.color);
  root.style.setProperty('--accent-rgb', topic.rgb);
  document.body.className = `accent-${topic.key}`;
}

// ── HEADER STATS ─────────────────────────────────────
function updateHeaderStats() {
  const allCards = Object.values(TOPICS)
    .flatMap(t => (window[t.dataVar] || []));
  const stats = Progress.getOverallStats(allCards);
  UI.setText('h-streak',   stats.streak);
  UI.setText('h-mastered', stats.mastered);
  UI.setText('h-starred',  stats.starred);
}

// ── LOAD TOPIC DATA (dynamic script inject) ──────────
function loadTopicScripts(topicKey) {
  return new Promise((resolve, reject) => {
    const topic = TOPICS[topicKey];
    if (!topic) { reject('Unknown topic'); return; }
    if (window[topic.dataVar]) { resolve(); return; } // already loaded
    let loaded = 0;
    topic.scripts.forEach(src => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = () => { if (++loaded === topic.scripts.length) resolve(); };
      s.onerror = reject;
      document.head.appendChild(s);
    });
  });
}

// ── GLOBAL INIT ──────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  Progress.load();
  updateHeaderStats();
  UI.setActiveNav(document.body.dataset.page || '');
});
