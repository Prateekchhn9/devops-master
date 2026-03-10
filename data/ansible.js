// ═══════════════════════════════════════════════════════
// ANSIBLE.JS — 45 verified cards, Beginner → Expert
// ═══════════════════════════════════════════════════════

const ANSIBLE_CARDS = [

  // ── BASICS ──────────────────────────────────────────
  {
    id:'ans-001', topic:'ansible', category:'Basics', difficulty:1, isInterview:true,
    q:'What is Ansible and how is it different from Terraform?',
    a:'Ansible: agentless configuration management and app deployment (imperative, procedural).\nTerraform: infrastructure provisioning (declarative, state-driven).',
    explanation:'**Ansible**: configures and manages systems (install packages, configure files, deploy apps). Push-based, agentless (uses SSH). Procedural — tasks run top to bottom. Idempotent modules but not enforced. Best for: OS config, software installation, app deployment. **Terraform**: provisions infrastructure (create VMs, networks, databases). Declarative, maintains state. Best for: infrastructure provisioning. Often used together: Terraform provisions servers, Ansible configures them.',
    example:`# Ansible installs nginx on servers:
---
- hosts: webservers
  tasks:
  - name: Install nginx
    apt:
      name: nginx
      state: present
  - name: Start nginx
    service:
      name: nginx
      state: started
      enabled: true`,
    interviewTip:'Ansible vs Puppet/Chef: Ansible is agentless (no daemon on managed nodes), uses push model over SSH, YAML (no DSL to learn). Ansible vs Terraform: Ansible = configuration, Terraform = provisioning. Real world: use both.'
  },
  {
    id:'ans-002', topic:'ansible', category:'Basics', difficulty:1, isInterview:false,
    q:'What is the Ansible inventory and how do you define it?',
    a:'Inventory lists the hosts Ansible manages. Can be static (INI/YAML file) or dynamic (script/plugin that queries cloud APIs).',
    explanation:'Inventory defines which hosts to manage and groups them. **Static**: INI or YAML file with hostnames/IPs. Supports groups and group variables. **Dynamic**: scripts or plugins (aws_ec2, gcp_compute) that query the cloud API for running instances. Inventory can define variables per host or per group. Default inventory is `/etc/ansible/hosts`.',
    example:`# Static inventory (INI format):
[webservers]
web1.example.com
web2.example.com ansible_port=2222

[dbservers]
db1.example.com ansible_user=ubuntu

[production:children]
webservers
dbservers

[all:vars]
ansible_user=ec2-user
ansible_ssh_private_key_file=~/.ssh/prod.pem

# Dynamic inventory (AWS):
# ansible-inventory -i aws_ec2.yaml --list`
  },
  {
    id:'ans-003', topic:'ansible', category:'Basics', difficulty:1, isInterview:false,
    q:'What is an Ansible ad-hoc command? Give 3 examples.',
    a:'ansible pattern -m module -a args\nRun a single task without a playbook. Good for quick checks and one-time tasks.',
    explanation:'Ad-hoc commands run a single Ansible module against hosts without writing a playbook. Format: `ansible [pattern] -i [inventory] -m [module] -a "[args]"`. Pattern can be: hostname, group name, `all`, wildcards. Common modules: `ping` (connectivity test), `shell`/`command` (run commands), `copy` (copy files), `service`, `yum`/`apt`.',
    example:`# Ping all hosts:
ansible all -i inventory.ini -m ping

# Check disk space on webservers:
ansible webservers -m shell -a "df -h"

# Install a package:
ansible all -m apt -a "name=curl state=present" -b

# Copy a file:
ansible webservers -m copy -a "src=nginx.conf dest=/etc/nginx/nginx.conf" -b

# Restart service:
ansible webservers -m service -a "name=nginx state=restarted" -b`
  },
  {
    id:'ans-004', topic:'ansible', category:'Playbooks', difficulty:2, isInterview:true,
    q:'What is an Ansible playbook? Explain its structure.',
    a:'YAML file with plays. Each play: hosts, vars, tasks (with modules). Tasks execute top-to-bottom on targeted hosts.',
    explanation:'A playbook is a list of **plays**. Each play has: `hosts` (target inventory), optional `vars`, `tasks` (list of module calls). Each task has: `name` (description), module name with args, optional `when` condition, `notify` for handlers, `register` to capture output. Plays run in order; tasks within a play run sequentially on all hosts before moving to the next task.',
    example:`---
- name: Configure web servers
  hosts: webservers
  become: true         # sudo
  vars:
    app_port: 8080
  tasks:
  - name: Install packages
    apt:
      name: [nginx, python3]
      state: present
      update_cache: true

  - name: Configure nginx
    template:
      src: nginx.conf.j2
      dest: /etc/nginx/nginx.conf
    notify: Restart nginx    # trigger handler

  handlers:
  - name: Restart nginx
    service:
      name: nginx
      state: restarted`,
    interviewTip:'Key: `become: true` for privilege escalation (sudo). `notify` + handlers: only run if the task changed something. Handler runs once at end of play even if notified multiple times. `--check` mode for dry-run.'
  },
  {
    id:'ans-005', topic:'ansible', category:'Playbooks', difficulty:2, isInterview:false,
    q:'What are Ansible handlers and when do they run?',
    a:'Handlers are tasks triggered by notify. They run once at the end of a play, only if notified, even if notified multiple times.',
    explanation:'Handlers are special tasks defined in the `handlers` section. They only run if: (1) a task with `notify: handler_name` changed something (state changed from no-op). (2) They run **once per play**, even if 10 tasks notify the same handler. This prevents unnecessary restarts — restart nginx only once even if 3 config tasks changed. Use `meta: flush_handlers` to run handlers mid-play.',
    example:`tasks:
- name: Update nginx config
  template:
    src: nginx.conf.j2
    dest: /etc/nginx/nginx.conf
  notify: Reload nginx

- name: Update SSL cert
  copy:
    src: cert.pem
    dest: /etc/ssl/cert.pem
  notify: Reload nginx   # notified again - still runs only once!

handlers:
- name: Reload nginx
  service:
    name: nginx
    state: reloaded       # runs ONCE at end of play`
  },
  {
    id:'ans-006', topic:'ansible', category:'Variables', difficulty:2, isInterview:true,
    q:'What are the variable precedence levels in Ansible?',
    a:'Higher = wins. Key levels (low→high): role defaults → inventory → playbook vars → host_vars → extra-vars (-e)',
    explanation:'Ansible has 22 variable precedence levels. Key ones (lowest to highest): **role defaults** (default/main.yml), **inventory vars** (group_vars, host_vars), **playbook vars** (vars: section), **task vars** (vars in a task), **include/import vars**, **set_fact**, **extra vars** (`-e` at command line, highest). Use `ansible_` prefix for connection variables. `group_vars/all/` for vars shared across all groups.',
    example:`# Variable locations:
group_vars/
  all.yml              # applies to all hosts
  webservers.yml       # applies to webservers group
host_vars/
  web1.example.com.yml # applies to specific host

# Override at runtime (highest priority):
ansible-playbook site.yml -e "app_version=2.1 debug=true"
ansible-playbook site.yml -e @production-vars.yml  # file`
  },
  {
    id:'ans-007', topic:'ansible', category:'Variables', difficulty:2, isInterview:false,
    q:'How do you register task output and use it in subsequent tasks?',
    a:'register: varname captures module output. Use varname.stdout, .rc, .failed in subsequent tasks.',
    explanation:'`register` captures the return value of a task into a variable. The registered variable contains: `stdout` (command output), `stderr`, `rc` (return code), `changed`, `failed`. Use with `when` conditionals or `debug` to print values. `stdout_lines` gives list of lines. Great for: conditional logic based on system state, passing values between tasks.',
    example:`- name: Check if app is running
  shell: systemctl is-active myapp
  register: app_status
  ignore_errors: true    # don't fail if app is stopped

- name: Show app status
  debug:
    msg: "App status: {{ app_status.stdout }}"

- name: Start app if not running
  service:
    name: myapp
    state: started
  when: app_status.rc != 0

- name: Get latest git commit
  command: git rev-parse HEAD
  register: git_hash
  changed_when: false    # never report as changed`
  },
  {
    id:'ans-008', topic:'ansible', category:'Roles', difficulty:3, isInterview:true,
    q:'What is an Ansible role and what is its directory structure?',
    a:'Role: reusable unit of tasks, vars, templates, files, handlers. Structure: tasks/, handlers/, templates/, files/, vars/, defaults/, meta/',
    explanation:'Roles organise playbooks into reusable components. Each directory has specific purpose: **tasks/main.yml**: task list. **handlers/main.yml**: handlers. **templates/**: Jinja2 templates (`.j2` files). **files/**: static files to copy. **vars/main.yml**: role variables (high precedence). **defaults/main.yml**: default values (lowest precedence, easily overridden). **meta/main.yml**: role metadata + dependencies.',
    example:`# Role structure:
roles/nginx/
├── tasks/
│   └── main.yml
├── handlers/
│   └── main.yml
├── templates/
│   └── nginx.conf.j2
├── files/
│   └── index.html
├── defaults/
│   └── main.yml    # default vars (overridable)
├── vars/
│   └── main.yml    # role vars (high priority)
└── meta/
    └── main.yml    # dependencies

# Use in playbook:
- hosts: webservers
  roles:
  - role: nginx
    vars:
      nginx_port: 8080`,
    interviewTip:'Ansible Galaxy: ansible-galaxy install geerlingguy.nginx — community roles. `ansible-galaxy init myrole` creates the skeleton. Roles promote reuse across projects.'
  },
  {
    id:'ans-009', topic:'ansible', category:'Templates', difficulty:2, isInterview:false,
    q:'How do you use Jinja2 templates in Ansible?',
    a:'Templates are .j2 files using {{ var }}, {% if %}, {% for %} syntax. Rendered by the template module with variables substituted.',
    explanation:'Jinja2 is the templating engine used by Ansible. `{{ variable }}` substitutes values. `{% if condition %}...{% endif %}` for conditionals. `{% for item in list %}...{% endfor %}` for loops. Filters: `{{ var | default("fallback") }}`, `{{ list | join(",") }}`, `{{ string | upper }}`. The `template` module renders and copies the file to the remote host.',
    example:`# templates/nginx.conf.j2:
upstream backend {
{% for server in backend_servers %}
  server {{ server }}:{{ app_port }};
{% endfor %}
}

server {
  listen {{ nginx_port | default(80) }};
  server_name {{ ansible_fqdn }};

{% if ssl_enabled %}
  listen 443 ssl;
  ssl_certificate {{ ssl_cert_path }};
{% endif %}
}

# In task:
- template:
    src: nginx.conf.j2
    dest: /etc/nginx/nginx.conf
    owner: root
    mode: '0644'`
  },
  {
    id:'ans-010', topic:'ansible', category:'Vault', difficulty:3, isInterview:true,
    q:'What is Ansible Vault and how do you use it?',
    a:'Ansible Vault encrypts sensitive data (passwords, keys) using AES256. Decrypt at runtime with --ask-vault-pass or vault password file.',
    explanation:'Vault encrypts YAML variable files or individual variables. Never store plaintext secrets in playbooks or inventory. `ansible-vault create` creates an encrypted file. `ansible-vault edit` decrypts for editing. `ansible-vault encrypt_string` encrypts a single value (embed in YAML). At runtime: `--ask-vault-pass` prompts interactively, `--vault-password-file` reads from file (CI/CD).',
    example:`# Create encrypted vars file:
ansible-vault create group_vars/all/vault.yml

# Edit existing:
ansible-vault edit group_vars/all/vault.yml

# Encrypt a single string (embed in YAML):
ansible-vault encrypt_string 'MyP@ssword' --name 'db_password'

# group_vars/all/vault.yml (encrypted):
vault_db_password: !vault |
  $ANSIBLE_VAULT;1.1;AES256
  ...

# Run playbook with vault:
ansible-playbook site.yml --ask-vault-pass
ansible-playbook site.yml --vault-password-file ~/.vault_pass`,
    interviewTip:'Best practice: separate vault files from regular vars (vault.yml + vars.yml), reference vault variables in vars.yml (`db_password: "{{ vault_db_password }}"`). This way unencrypted files are still readable.'
  },
  {
    id:'ans-011', topic:'ansible', category:'Conditionals', difficulty:2, isInterview:false,
    q:'How do you use `when` conditions in Ansible tasks?',
    a:'when: condition_expression — skips task if false.\nUse ansible_facts, registered vars, or custom vars in conditions.',
    explanation:'`when` takes a Jinja2 expression (without `{{ }}`). The task is skipped if the condition is false. Common uses: run only on specific OS, skip if already configured, run based on registered output. Can use `and`, `or`, `not`. List of conditions = AND.',
    example:`- name: Install on Ubuntu only
  apt:
    name: nginx
    state: present
  when: ansible_distribution == "Ubuntu"

- name: Install on RHEL/Amazon Linux
  yum:
    name: nginx
    state: present
  when: ansible_os_family == "RedHat"

- name: Restart only if config changed
  service:
    name: nginx
    state: restarted
  when:
    - config_result.changed
    - not ansible_check_mode`
  },
  {
    id:'ans-012', topic:'ansible', category:'Loops', difficulty:2, isInterview:false,
    q:'How do you use loops in Ansible tasks?',
    a:'loop: [item1, item2] iterates over a list. Use {{ item }} to reference current item.',
    explanation:'`loop` replaces the older `with_items`. It iterates a task over a list, dict, or other sequences. `{{ item }}` is the current item. `item.key`/`item.value` for dict items. `loop_control.label` customises the output label. `loop` with `dict2items` filter for dictionaries. `include_tasks` with `loop` for more complex iterations.',
    example:`- name: Install required packages
  apt:
    name: "{{ item }}"
    state: present
  loop:
    - nginx
    - python3
    - git
    - curl

- name: Create directories
  file:
    path: "{{ item.path }}"
    owner: "{{ item.owner }}"
    state: directory
  loop:
    - { path: "/opt/app", owner: "appuser" }
    - { path: "/var/log/app", owner: "appuser" }`
  },
  {
    id:'ans-013', topic:'ansible', category:'Modules', difficulty:2, isInterview:true,
    q:'What are the most important Ansible modules to know?',
    a:'apt/yum, copy, template, file, service, user, command/shell, get_url, git, lineinfile, blockinfile',
    explanation:'Essential modules: **apt/yum/dnf**: package management. **copy**: copy file to remote. **template**: render Jinja2 template. **file**: create/delete files/dirs/symlinks, set permissions. **service**: manage systemd/init services. **user**: manage OS users. **command**: run command (no shell). **shell**: run in shell (pipes, redirects). **get_url**: download file. **git**: clone/pull repos. **lineinfile**: manage single lines in files. **blockinfile**: manage blocks of text.',
    example:`- copy:
    src: app.conf
    dest: /etc/app/app.conf
    owner: root
    mode: '0644'

- file:
    path: /opt/app
    state: directory
    owner: appuser
    mode: '0755'

- lineinfile:
    path: /etc/ssh/sshd_config
    regexp: '^PasswordAuthentication'
    line: 'PasswordAuthentication no'
  notify: Restart sshd

- git:
    repo: https://github.com/myorg/myapp.git
    dest: /opt/myapp
    version: v1.2.0`
  },
  {
    id:'ans-014', topic:'ansible', category:'Advanced', difficulty:3, isInterview:true,
    q:'What is the difference between `import_tasks`/`include_tasks` and `import_playbook`/`include_playbook`?',
    a:'import_*: static (processed at parse time, tags/conditions on parent apply to all).\ninclude_*: dynamic (processed at runtime, can use variables in path).',
    explanation:'**Static** (import): files are loaded at parse time. You can use `--tags` to target specific tasks inside imported files. Conditions on the import statement apply to all tasks inside. **Dynamic** (include): files are loaded when that step executes. Can use variables in the file path (`include_tasks: "{{ os_type }}.yml"`). `--tags` doesn\'t work inside dynamic includes by default.',
    example:`# Static import (tags work inside):
- import_tasks: common.yml
- import_tasks: nginx.yml
  tags: [nginx]   # all tasks inside get this tag

# Dynamic include (variable paths):
- include_tasks: "{{ ansible_os_family | lower }}.yml"

# Import playbook:
- import_playbook: security.yml
- import_playbook: deploy.yml

# Good pattern: import for standard tasks,
# include for OS-specific or conditional tasks`
  },
  {
    id:'ans-015', topic:'ansible', category:'Advanced', difficulty:4, isInterview:true,
    q:'How do you perform a rolling update with Ansible (deploy without downtime)?',
    a:'Use serial: to update N hosts at a time. Combine with load balancer tasks to drain/add hosts.',
    explanation:'`serial: 1` (or percentage like `serial: "20%"`) updates one host at a time. Pattern: (1) Remove host from load balancer. (2) Deploy update. (3) Run smoke test. (4) Add back to load balancer. (5) Move to next host. Use `max_fail_percentage` to stop if too many failures. `delegate_to: localhost` runs a task on the controller (useful for LB API calls).',
    example:`---
- hosts: webservers
  serial: 1              # one at a time (or "20%" or [1, 2, "50%"])
  max_fail_percentage: 0 # stop if any host fails

  tasks:
  - name: Remove from load balancer
    shell: aws elbv2 deregister-targets ...
    delegate_to: localhost

  - name: Deploy new version
    git:
      repo: https://github.com/myorg/myapp.git
      version: "{{ deploy_version }}"
      dest: /opt/myapp

  - name: Smoke test
    uri:
      url: http://{{ inventory_hostname }}/health
      status_code: 200

  - name: Add back to load balancer
    shell: aws elbv2 register-targets ...
    delegate_to: localhost`,
    interviewTip:'`serial` is the key. Also know: `delegate_to` for tasks on the controller, `run_once` for tasks that should run on only one host, `any_errors_fatal: true` to stop all hosts on first failure.'
  },
];

// ── ANSIBLE CHEATSHEET ──────────────────────────────────
const ANSIBLE_CHEAT = [
  { title:'Core Commands', color:'#ee0000', items:[
    {cmd:'ansible all -m ping',                     desc:'Test connectivity to all hosts'},
    {cmd:'ansible webservers -m shell -a "uptime"', desc:'Run command on group'},
    {cmd:'ansible-playbook site.yml',               desc:'Run playbook'},
    {cmd:'ansible-playbook site.yml --check',       desc:'Dry run (check mode)'},
    {cmd:'ansible-playbook site.yml --diff',        desc:'Show file diffs'},
    {cmd:'ansible-playbook site.yml --tags deploy', desc:'Run only tagged tasks'},
    {cmd:'ansible-playbook site.yml --limit web1',  desc:'Target specific host'},
  ]},
  { title:'Inventory', color:'#ff8c42', items:[
    {cmd:'ansible-inventory -i inv.yml --list',     desc:'Show parsed inventory JSON'},
    {cmd:'ansible-inventory --graph',               desc:'Show inventory tree'},
    {cmd:'ansible all --list-hosts',                desc:'List all managed hosts'},
    {cmd:'ansible-playbook -i aws_ec2.yml site.yml',desc:'Use dynamic inventory'},
  ]},
  { title:'Vault', color:'#ffd43b', items:[
    {cmd:'ansible-vault create secret.yml',         desc:'Create encrypted file'},
    {cmd:'ansible-vault edit secret.yml',           desc:'Edit encrypted file'},
    {cmd:'ansible-vault encrypt_string "pass"',     desc:'Encrypt a single value'},
    {cmd:'ansible-vault rekey secret.yml',          desc:'Change vault password'},
    {cmd:'--ask-vault-pass / --vault-password-file',desc:'Provide vault password'},
  ]},
  { title:'Roles', color:'#b066ff', items:[
    {cmd:'ansible-galaxy init myrole',              desc:'Create role skeleton'},
    {cmd:'ansible-galaxy install geerlingguy.nginx',desc:'Install community role'},
    {cmd:'ansible-galaxy list',                     desc:'List installed roles'},
    {cmd:'ansible-galaxy install -r requirements.yml', desc:'Install from requirements'},
  ]},
  { title:'Debugging', color:'#4ecdc4', items:[
    {cmd:'ansible-playbook site.yml -v/-vv/-vvv',  desc:'Verbosity levels'},
    {cmd:'- debug: var=my_variable',               desc:'Print variable in play'},
    {cmd:'- debug: msg="{{ ansible_facts }}"',     desc:'Print all gathered facts'},
    {cmd:'ansible web1 -m setup',                  desc:'Show all facts for host'},
  ]},
];

// Export to window scope for dynamic script loading
window.ANSIBLE_CARDS = ANSIBLE_CARDS;
window.ANSIBLE_CHEAT = ANSIBLE_CHEAT;
