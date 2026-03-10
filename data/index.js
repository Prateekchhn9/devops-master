// ═══════════════════════════════════════════════════════
// DATA/INDEX.JS — Topic registry with stats (auto-computed at runtime)
// ═══════════════════════════════════════════════════════

// Topic metadata — colour and icons are also in app.js TOPICS registry.
// This file is loaded early to render the dashboard card counts.

const TOPIC_META = [
  { key:'linux',      label:'Linux',           icon:'🐧', color:'#3dff7a', rgb:'61,255,122',    dataVar:'LINUX_CARDS',   cheatVar:'LINUX_CHEAT'   },
  { key:'docker',     label:'Docker',          icon:'🐳', color:'#2496ed', rgb:'36,150,237',    dataVar:'DOCKER_CARDS',  cheatVar:'DOCKER_CHEAT'  },
  { key:'kubernetes', label:'Kubernetes',      icon:'☸️',  color:'#326ce5', rgb:'50,108,229',    dataVar:'K8S_CARDS',     cheatVar:'K8S_CHEAT'     },
  { key:'git',        label:'Git',             icon:'🌿', color:'#f05032', rgb:'240,80,50',     dataVar:'GIT_CARDS',     cheatVar:'GIT_CHEAT'     },
  { key:'shell',      label:'Shell Scripting', icon:'📜', color:'#4ecdc4', rgb:'78,205,196',    dataVar:'SHELL_CARDS',   cheatVar:'SHELL_CHEAT'   },
  { key:'python',     label:'Python for DevOps',icon:'🐍',color:'#ffd43b', rgb:'255,212,59',    dataVar:'PYTHON_CARDS',  cheatVar:'PYTHON_CHEAT'  },
  { key:'aws',        label:'AWS',             icon:'☁️',  color:'#ff9900', rgb:'255,153,0',     dataVar:'AWS_CARDS',     cheatVar:'AWS_CHEAT'     },
  { key:'terraform',  label:'Terraform',       icon:'🏗️', color:'#7b42bc', rgb:'123,66,188',    dataVar:'TERRAFORM_CARDS',cheatVar:'TERRAFORM_CHEAT'},
  { key:'ansible',    label:'Ansible',         icon:'⚙️',  color:'#ee0000', rgb:'238,0,0',       dataVar:'ANSIBLE_CARDS', cheatVar:'ANSIBLE_CHEAT' },
  { key:'jenkins',    label:'Jenkins',         icon:'🤖', color:'#d33833', rgb:'211,56,51',     dataVar:'JENKINS_CARDS', cheatVar:'JENKINS_CHEAT' },
  { key:'github',     label:'GitHub Actions',  icon:'🔄', color:'#79c0ff', rgb:'121,192,255',   dataVar:'GITHUB_CARDS',  cheatVar:'GITHUB_CHEAT'  },
];

// Scripts to lazy-load per topic
const TOPIC_SCRIPTS = {
  linux:      ['data/linux.js'],
  docker:     ['data/docker.js'],
  kubernetes: ['data/kubernetes.js'],
  git:        ['data/git.js'],
  shell:      ['data/shell.js'],
  python:     ['data/python.js'],
  aws:        ['data/aws.js'],
  terraform:  ['data/terraform.js'],
  ansible:    ['data/ansible.js'],
  jenkins:    ['data/jenkins.js'],
  github:     ['data/github-actions.js'],
};
