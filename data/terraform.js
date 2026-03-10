// ═══════════════════════════════════════════════════════
// TERRAFORM.JS — 45 verified cards, Beginner → Expert
// ═══════════════════════════════════════════════════════

const TERRAFORM_CARDS = [

  // ── BASICS ──────────────────────────────────────────
  {
    id:'tf-001', topic:'terraform', category:'Basics', difficulty:1, isInterview:true,
    q:'What is Terraform and what problem does it solve?',
    a:'Infrastructure as Code tool by HashiCorp. Declare desired infrastructure in HCL, Terraform provisions and manages it across clouds.',
    explanation:'Without IaC, infrastructure is created manually (ClickOps) — not repeatable, not auditable, hard to replicate across environments. Terraform lets you define infrastructure in code (HCL), plan changes before applying, and manage state. **Declarative**: you describe the desired end state, not the steps. Supports 1000+ providers: AWS, Azure, GCP, Kubernetes, Datadog, GitHub, etc.',
    example:`# main.tf - define an EC2 instance:
terraform {
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 5.0" }
  }
}
provider "aws" { region = "us-east-1" }

resource "aws_instance" "web" {
  ami           = "ami-0abcdef1234567890"
  instance_type = "t3.micro"
  tags          = { Name = "web-server" }
}`,
    interviewTip:'Key concepts: declarative IaC, provider ecosystem, state file, plan-apply workflow, idempotent. Contrast with Ansible (imperative, configuration management) and CloudFormation (AWS-only).'
  },
  {
    id:'tf-002', topic:'terraform', category:'Basics', difficulty:1, isInterview:false,
    q:'What is the Terraform workflow? Explain init, plan, apply, destroy.',
    a:'init: download providers\nplan: show what will change\napply: make changes\ndestroy: tear everything down',
    explanation:'**terraform init**: initialises working directory, downloads providers and modules. **terraform plan**: compares desired state (HCL) with current state (state file) and shows a diff — what will be created/modified/destroyed. Always review the plan. **terraform apply**: executes the plan. **terraform destroy**: destroys all managed resources. `terraform fmt` formats code. `terraform validate` syntax-checks.',
    example:`terraform init                  # download providers
terraform plan                  # preview changes
terraform plan -out=tfplan      # save plan
terraform apply                 # apply (prompts yes/no)
terraform apply -auto-approve   # no prompt (CI/CD)
terraform apply tfplan          # apply saved plan
terraform destroy               # destroy all resources
terraform fmt                   # format code
terraform validate              # syntax check`
  },
  {
    id:'tf-003', topic:'terraform', category:'State', difficulty:2, isInterview:true,
    q:'What is the Terraform state file and why is it critical?',
    a:'terraform.tfstate: maps your HCL resources to real infrastructure. Terraform cannot manage resources without it.',
    explanation:'The state file is Terraform\'s source of truth about what it manages. It stores: resource IDs (e.g., EC2 instance ID), metadata, dependencies. Without state, Terraform can\'t know what already exists — it would try to recreate everything. **Never** store state in git (contains secrets). Use **remote state** (S3 + DynamoDB, Terraform Cloud) for teams. State locking prevents concurrent applies.',
    example:`# Remote state in S3 (recommended):
terraform {
  backend "s3" {
    bucket         = "my-tfstate-bucket"
    key            = "prod/terraform.tfstate"
    region         = "us-east-1"
    dynamodb_table = "terraform-locks"   # state locking
    encrypt        = true
  }
}

# State commands:
terraform state list                    # list all resources
terraform state show aws_instance.web  # inspect resource
terraform state mv old_name new_name   # rename resource
terraform state rm aws_instance.old    # remove from state`,
    interviewTip:'State file contains sensitive data (passwords, IPs). Never commit to git. Remote state with locking is mandatory for teams. State migration between backends: terraform init -migrate-state.'
  },
  {
    id:'tf-004', topic:'terraform', category:'Basics', difficulty:2, isInterview:true,
    q:'What are Terraform providers and how do you version-lock them?',
    a:'Providers are plugins that interact with APIs (AWS, GCP, K8s). Version-lock with required_providers to prevent breaking changes.',
    explanation:'Providers are the bridge between Terraform and external APIs. Each provider is downloaded by `terraform init`. The `.terraform.lock.hcl` file records exact provider versions and checksums — commit this to git to ensure everyone uses the same provider version. **Version constraints**: `~>5.0` = 5.x only, `>=4.0, <6.0` = range, `=5.1.0` = exact.',
    example:`terraform {
  required_version = ">= 1.5.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"     # any 5.x
    }
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = ">= 2.20.0"
    }
  }
}

# Lock file (commit to git!):
# .terraform.lock.hcl - auto-generated by init
terraform providers lock -platform linux_amd64`
  },

  // ── HCL SYNTAX ──────────────────────────────────────
  {
    id:'tf-005', topic:'terraform', category:'HCL', difficulty:2, isInterview:false,
    q:'What are the main HCL block types in Terraform?',
    a:'terraform, provider, resource, data, variable, output, locals, module',
    explanation:'**terraform**: global settings (backend, required_providers). **provider**: configure a provider (credentials, region). **resource**: create/manage infrastructure. **data**: read existing infrastructure (data source). **variable**: input parameters. **output**: export values. **locals**: computed values. **module**: reuse code.',
    example:`# resource - creates infrastructure:
resource "aws_s3_bucket" "assets" {
  bucket = "my-assets-\${var.env}"
  tags   = local.common_tags
}

# data - reads existing infra (not managed):
data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"]  # Canonical
  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd/ubuntu-*-22.04-amd64-server-*"]
  }
}

# output - expose values:
output "bucket_arn" {
  value = aws_s3_bucket.assets.arn
}`
  },
  {
    id:'tf-006', topic:'terraform', category:'HCL', difficulty:2, isInterview:true,
    q:'What are Terraform variables and how do you provide values?',
    a:'Declared with variable blocks. Values via: -var flag, .tfvars file, TF_VAR_ env vars, or interactive prompt.',
    explanation:'Variables make configurations reusable. Define with `variable` block (type, description, default, validation). Provide values in priority order: (1) `-var` or `-var-file` CLI flags. (2) `terraform.tfvars` (auto-loaded). (3) `*.auto.tfvars` (auto-loaded). (4) `TF_VAR_name` environment variables. (5) Default in variable definition. (6) Interactive prompt (if no default).',
    example:`# variables.tf:
variable "instance_type" {
  type        = string
  description = "EC2 instance type"
  default     = "t3.micro"
  validation {
    condition     = contains(["t3.micro","t3.small","t3.medium"], var.instance_type)
    error_message = "Must be a valid t3 instance type."
  }
}
variable "db_password" {
  type      = string
  sensitive = true    # won't show in plan output
}

# terraform.tfvars:
instance_type = "t3.small"

# CLI:
terraform apply -var="instance_type=t3.medium"`,
    interviewTip:'`sensitive = true` hides value in plan/apply output. Never hardcode secrets — use sensitive variables + inject via environment (TF_VAR_db_password) or Vault provider. Variable types: string, number, bool, list, map, object, tuple.'
  },
  {
    id:'tf-007', topic:'terraform', category:'HCL', difficulty:2, isInterview:false,
    q:'What are Terraform locals and when should you use them?',
    a:'locals: computed/derived values used within a module. Reduce repetition and centralise logic.',
    explanation:'`locals` (local values) are like variables but computed from expressions rather than user input. Use them to: centralise tag definitions, compute derived values, simplify complex expressions. They\'re only scoped to the current module. Unlike variables, locals can reference other locals (in order).',
    example:`locals {
  env     = terraform.workspace
  region  = data.aws_region.current.name
  name_prefix = "\${var.project}-\${local.env}"
  common_tags = {
    Project     = var.project
    Environment = local.env
    ManagedBy   = "terraform"
    Region      = local.region
  }
}

resource "aws_s3_bucket" "data" {
  bucket = "\${local.name_prefix}-data"
  tags   = local.common_tags
}`
  },
  {
    id:'tf-008', topic:'terraform', category:'HCL', difficulty:3, isInterview:false,
    q:'How do you use `count` and `for_each` to create multiple resources?',
    a:'count: create N copies by index.\nfor_each: create copies from map/set — each has a unique key.',
    explanation:'**count**: simple repetition. Access with `count.index`. Limitation: adding/removing items from the middle re-indexes everything downstream. **for_each**: preferred for named resources — key changes don\'t affect other resources. `each.key` and `each.value` available. Use set of strings or map of objects.',
    example:`# count (simple):
resource "aws_instance" "web" {
  count         = 3
  ami           = var.ami_id
  instance_type = "t3.micro"
  tags          = { Name = "web-\${count.index}" }
}

# for_each (preferred for named resources):
resource "aws_iam_user" "team" {
  for_each = toset(["alice", "bob", "charlie"])
  name     = each.key
}

# for_each with map:
resource "aws_s3_bucket" "envs" {
  for_each = { prod = "us-east-1", staging = "eu-west-1" }
  bucket   = "myapp-\${each.key}"
  tags     = { Environment = each.key, Region = each.value }
}`
  },
  {
    id:'tf-009', topic:'terraform', category:'HCL', difficulty:3, isInterview:false,
    q:'What are Terraform expressions? Give examples of `for`, `dynamic`, and `condition ? a : b`.',
    a:'for: list/map comprehension\ndynamic: generate nested blocks\ncondition ? true_val : false_val: ternary',
    explanation:'Terraform expressions enable complex config. **for**: `[for s in var.names : upper(s)]`. **Ternary**: `var.env == "prod" ? "t3.large" : "t3.micro"`. **dynamic blocks**: generate repeated nested configuration blocks from a list/map. **splat**: `aws_instance.web[*].id`.',
    example:`# Ternary:
instance_type = var.env == "prod" ? "t3.large" : "t3.micro"

# For expression:
output "instance_ids" {
  value = [for i in aws_instance.web : i.id]
}
output "name_to_ip" {
  value = {for k, v in aws_instance.web : k => v.private_ip}
}

# Dynamic block:
resource "aws_security_group" "web" {
  dynamic "ingress" {
    for_each = var.allowed_ports
    content {
      from_port   = ingress.value
      to_port     = ingress.value
      protocol    = "tcp"
      cidr_blocks = ["0.0.0.0/0"]
    }
  }
}`
  },

  // ── MODULES ─────────────────────────────────────────
  {
    id:'tf-010', topic:'terraform', category:'Modules', difficulty:3, isInterview:true,
    q:'What are Terraform modules and why are they important?',
    a:'Modules are reusable Terraform configurations. Encapsulate resources, accept inputs (variables), return outputs. DRY infrastructure.',
    explanation:'Modules let you package infrastructure patterns for reuse. A module is just a directory with `.tf` files. The **root module** is your main working directory. **Child modules** are called with `module` blocks. **Public registry**: `registry.terraform.io` has community modules (AWS VPC, EKS, RDS). Modules accept `variables` as inputs and expose `outputs`. Version with Git tags.',
    example:`# Calling a module:
module "vpc" {
  source  = "terraform-aws-modules/vpc/aws"
  version = "5.0.0"

  name   = "prod-vpc"
  cidr   = "10.0.0.0/16"
  azs    = ["us-east-1a", "us-east-1b", "us-east-1c"]
  private_subnets = ["10.0.1.0/24", "10.0.2.0/24"]
  public_subnets  = ["10.0.101.0/24", "10.0.102.0/24"]
  enable_nat_gateway = true
}

# Using module output:
resource "aws_instance" "app" {
  subnet_id = module.vpc.private_subnets[0]
}`,
    interviewTip:'Module best practices: always pin versions, expose only necessary variables, use outputs for cross-module references. Internal module structure: main.tf, variables.tf, outputs.tf, README.md. Never hardcode values that differ between environments.'
  },
  {
    id:'tf-011', topic:'terraform', category:'Modules', difficulty:3, isInterview:false,
    q:'How do you structure a Terraform project for multiple environments?',
    a:'Option 1: workspaces (single code, multiple state files).\nOption 2: separate directories per env (recommended for significant differences).',
    explanation:'**Workspaces**: `terraform workspace new prod` creates a separate state file for each workspace. Simple but all envs share the same code — harder to have significant differences. **Directory structure**: separate `environments/dev/`, `environments/prod/` each with their own `main.tf` and `terraform.tfvars`. They call shared modules. More explicit, handles env differences better. Most teams prefer directory structure.',
    example:`# Directory approach (recommended):
infrastructure/
├── modules/
│   ├── vpc/
│   ├── eks/
│   └── rds/
├── environments/
│   ├── dev/
│   │   ├── main.tf       # calls modules
│   │   ├── variables.tf
│   │   └── terraform.tfvars
│   └── prod/
│       ├── main.tf
│       ├── variables.tf
│       └── terraform.tfvars

# Terragrunt is popular for DRY multi-env configs`
  },

  // ── STATE MANAGEMENT ─────────────────────────────────
  {
    id:'tf-012', topic:'terraform', category:'State', difficulty:3, isInterview:true,
    q:'What is Terraform state locking and why is it needed?',
    a:'Prevents concurrent applies from corrupting state. S3 backend uses DynamoDB for locking.',
    explanation:'If two people run `terraform apply` simultaneously, they could both read the same state, make conflicting changes, and corrupt the state file. **State locking** prevents this — only one apply can run at a time. S3 backend uses a DynamoDB table for locking (uses a conditional put). Terraform Cloud has built-in locking. If a lock gets stuck (crash during apply), use `terraform force-unlock LOCK_ID`.',
    example:`# S3 backend with DynamoDB locking:
terraform {
  backend "s3" {
    bucket         = "tfstate-prod"
    key            = "app/terraform.tfstate"
    region         = "us-east-1"
    dynamodb_table = "terraform-state-lock"
    encrypt        = true
  }
}

# DynamoDB table needs LockID (String) primary key:
resource "aws_dynamodb_table" "tf_lock" {
  name           = "terraform-state-lock"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "LockID"
  attribute {
    name = "LockID"
    type = "S"
  }
}`
  },
  {
    id:'tf-013', topic:'terraform', category:'State', difficulty:3, isInterview:false,
    q:'How do you import existing infrastructure into Terraform state?',
    a:'terraform import resource_type.name resource_id\nThen write matching HCL config to avoid plan showing differences.',
    explanation:'`terraform import` brings existing resources under Terraform management by adding them to state. After importing, you must write matching HCL configuration — otherwise `terraform plan` will show a diff (Terraform wants to change the resource to match your config). Terraform 1.5+ supports `import` blocks in HCL for declarative imports. `terraform show -json` helps generate the config.',
    example:`# 1. Write the resource block first:
resource "aws_instance" "legacy" {
  # ... configuration
}

# 2. Import:
terraform import aws_instance.legacy i-1234567890abcdef0

# 3. Plan should show no changes:
terraform plan   # should show: "No changes."

# Terraform 1.5+ import block:
import {
  to = aws_instance.legacy
  id = "i-1234567890abcdef0"
}`
  },

  // ── BEST PRACTICES ───────────────────────────────────
  {
    id:'tf-014', topic:'terraform', category:'Best Practices', difficulty:3, isInterview:true,
    q:'What are Terraform best practices for production use?',
    a:'Remote state + locking, pin versions, use modules, separate envs, CI/CD pipeline, sentinel policies, no secrets in code.',
    explanation:'Production checklist: (1) Remote state with locking (S3+DynamoDB or Terraform Cloud). (2) Pin provider and module versions. (3) Modular code. (4) Separate state per environment. (5) CI/CD: plan in PR, apply on merge. (6) `terraform validate` and `tflint` in CI. (7) Never store secrets in `.tf` files — use Vault provider or environment variables. (8) Tag all resources. (9) `terraform fmt` and consistent style.',
    example:`# CI/CD pipeline (GitHub Actions):
- name: Terraform Plan
  run: |
    terraform init
    terraform validate
    tflint
    terraform plan -out=tfplan

# PR shows plan output for review
# On merge to main:
- name: Terraform Apply
  run: terraform apply tfplan

# tflint catches issues:
# - Unused variables
# - Invalid instance types
# - Security group too permissive`,
    interviewTip:'Mention: Checkov or tfsec for security scanning of Terraform code. Infracost for cost estimation before apply. Atlantis for automated PR-based Terraform workflows. Terraform Cloud for collaboration.'
  },
  {
    id:'tf-015', topic:'terraform', category:'Best Practices', difficulty:3, isInterview:false,
    q:'What is `terraform taint` and `terraform replace`?',
    a:'Mark a resource for destruction and recreation on next apply. `taint` is deprecated — use `terraform apply -replace=resource`.',
    explanation:'Sometimes a resource is in a broken state but Terraform doesn\'t detect it (e.g., misconfigured EC2 instance that Terraform thinks is healthy). `terraform apply -replace=aws_instance.web` forces that resource to be destroyed and recreated. This is the modern replacement for the deprecated `terraform taint` command. Useful for: forcing AMI refresh, recovering broken resources.',
    example:`# Modern way (Terraform 0.15.2+):
terraform apply -replace="aws_instance.web"

# Multiple resources:
terraform apply \
  -replace="aws_instance.web" \
  -replace="aws_eip.web"

# Old way (deprecated):
terraform taint aws_instance.web
terraform apply`
  },
  {
    id:'tf-016', topic:'terraform', category:'Advanced', difficulty:4, isInterview:true,
    q:'What are Terraform provisioners and why should they be used sparingly?',
    a:'Provisioners run scripts on resources after creation (remote-exec, local-exec, file). Last resort — use dedicated tools (Ansible, user-data) instead.',
    explanation:'Provisioners run scripts after resource creation. `remote-exec`: SSH/WinRM into resource and run commands. `local-exec`: run command on the machine running Terraform. `file`: copy files to resource. **Problems**: not idempotent, not retried properly if they fail, resource stays "tainted". Better alternatives: EC2 user_data, Packer for AMI baking, Ansible for configuration management.',
    example:`# local-exec (trigger Ansible after TF):
resource "aws_instance" "app" {
  ami           = var.ami_id
  instance_type = "t3.micro"

  provisioner "local-exec" {
    command = "ansible-playbook -i '\${self.public_ip},' deploy.yml"
  }
}

# null_resource for standalone provisioning:
resource "null_resource" "configure" {
  triggers = { instance_id = aws_instance.app.id }
  provisioner "remote-exec" {
    connection {
      host = aws_instance.app.public_ip
    }
    inline = ["sudo apt-get update -y"]
  }
}`
  },
  {
    id:'tf-017', topic:'terraform', category:'Advanced', difficulty:4, isInterview:false,
    q:'What is the `lifecycle` meta-argument and what options does it have?',
    a:'lifecycle controls resource lifecycle: create_before_destroy, prevent_destroy, ignore_changes, replace_triggered_by',
    explanation:'**create_before_destroy**: creates replacement before destroying old one (zero downtime). Important for resources used by others (e.g., launch templates). **prevent_destroy**: blocks `terraform destroy` on critical resources (databases, state buckets). **ignore_changes**: Terraform ignores specific attributes changed outside Terraform (auto-scaling groups, tags managed elsewhere). **replace_triggered_by**: force replacement when another resource changes.',
    example:`resource "aws_instance" "web" {
  ami           = var.ami_id
  instance_type = var.instance_type

  lifecycle {
    create_before_destroy = true    # zero-downtime replacement
    prevent_destroy       = true    # never delete this instance
    ignore_changes        = [       # don't revert manual changes
      tags,
      user_data,
    ]
    replace_triggered_by = [        # replace when AMI changes
      aws_ami.app
    ]
  }
}`
  },
  {
    id:'tf-018', topic:'terraform', category:'Advanced', difficulty:4, isInterview:true,
    q:'What is Terragrunt and what problems does it solve?',
    a:'Thin wrapper around Terraform. Solves: DRY backend configs, multi-module orchestration, dependency management, keeping configs DRY across environments.',
    explanation:'Terragrunt automates common Terraform patterns: **DRY backend config** — define S3 backend once, auto-generate per-module. **Dependency management** — automatically run modules in dependency order. **DRY inputs** — inherit variables from parent configs. **run-all** — apply all modules in a directory tree. Popular for large multi-environment, multi-account setups.',
    example:`# terragrunt.hcl (root):
remote_state {
  backend = "s3"
  config = {
    bucket         = "tfstate-\${local.account_id}"
    key            = "\${path_relative_to_include()}/terraform.tfstate"
    region         = "us-east-1"
    dynamodb_table = "terraform-locks"
  }
}

# environments/prod/vpc/terragrunt.hcl:
include "root" { path = find_in_parent_folders() }
terraform { source = "../../../../modules/vpc" }
inputs = { cidr = "10.0.0.0/16" }

# Apply all in order:
terragrunt run-all apply`
  },
  {
    id:'tf-019', topic:'terraform', category:'Advanced', difficulty:4, isInterview:false,
    q:'What is Terraform CDK (CDKTF) and how does it differ from HCL?',
    a:'CDK for Terraform: write Terraform config in TypeScript/Python/Go etc. instead of HCL. Compiles to Terraform JSON.',
    explanation:'CDKTF lets you use general-purpose programming languages (TypeScript, Python, Java, Go, C#) to define Terraform infrastructure. Benefits: real loops and conditionals, code reuse, type safety, IDE autocomplete, testing frameworks. Drawbacks: adds complexity, harder to read for ops teams familiar with HCL. Output is standard Terraform JSON — same plan/apply workflow.',
    example:`// TypeScript CDKTF:
import { App, TerraformStack } from "cdktf";
import { AwsProvider, ec2 } from "@cdktf/provider-aws";

class MyStack extends TerraformStack {
  constructor(scope: Construct, id: string) {
    super(scope, id);
    new AwsProvider(this, "AWS", { region: "us-east-1" });
    new ec2.Instance(this, "web", {
      ami: "ami-0abcdef1234",
      instanceType: "t3.micro",
    });
  }
}

const app = new App();
new MyStack(app, "prod");
app.synth();  // generates Terraform JSON`
  },
  {
    id:'tf-020', topic:'terraform', category:'Advanced', difficulty:5, isInterview:true,
    q:'How do you handle secrets in Terraform safely?',
    a:'Never hardcode secrets. Use: sensitive variables + env vars, Vault provider, AWS Secrets Manager data source, SOPS encrypted files.',
    explanation:'Terraform state can contain secrets (DB passwords, API keys). Strategy: (1) Mark variables as `sensitive = true`. (2) Inject via `TF_VAR_` environment variables (not in code). (3) **HashiCorp Vault provider**: read secrets from Vault at apply time. (4) **AWS Secrets Manager data source**: read secrets directly. (5) **SOPS**: encrypt `.tfvars` files with AWS KMS or GPG. (6) Encrypt state file at rest (S3 SSE). (7) Use IAM roles — avoid static credentials entirely.',
    example:`# 1. Sensitive variable:
variable "db_password" {
  type      = string
  sensitive = true  # hidden from output
}

# 2. Vault provider:
data "vault_generic_secret" "db" {
  path = "secret/prod/database"
}
resource "aws_db_instance" "main" {
  password = data.vault_generic_secret.db.data["password"]
}

# 3. AWS Secrets Manager:
data "aws_secretsmanager_secret_version" "db" {
  secret_id = "prod/db/password"
}
# Access: jsondecode(data.aws_secretsmanager_secret_version.db.secret_string)["password"]`,
    interviewTip:'Also mention: remote state should be encrypted (S3 SSE-KMS). Terraform Cloud encrypts state. The `sensitive` attribute prevents plan output but value is still stored in state — protect state file access via IAM.'
  },
];

// ── TERRAFORM CHEATSHEET ────────────────────────────────
const TERRAFORM_CHEAT = [
  { title:'Core Commands', color:'#7b42bc', items:[
    {cmd:'terraform init',                      desc:'Initialise, download providers'},
    {cmd:'terraform plan -out=tfplan',          desc:'Preview changes, save plan'},
    {cmd:'terraform apply tfplan',              desc:'Apply saved plan'},
    {cmd:'terraform apply -auto-approve',       desc:'Apply without prompt (CI/CD)'},
    {cmd:'terraform destroy -auto-approve',     desc:'Destroy all resources'},
    {cmd:'terraform fmt -recursive',            desc:'Format all HCL files'},
    {cmd:'terraform validate',                  desc:'Syntax + semantic check'},
  ]},
  { title:'State', color:'#4d9fff', items:[
    {cmd:'terraform state list',                desc:'List all managed resources'},
    {cmd:'terraform state show resource.name',  desc:'Inspect resource in state'},
    {cmd:'terraform state mv old new',          desc:'Rename resource in state'},
    {cmd:'terraform state rm resource.name',    desc:'Remove from state (not destroy)'},
    {cmd:'terraform import resource.name id',   desc:'Import existing resource'},
    {cmd:'terraform force-unlock LOCK_ID',      desc:'Release stuck state lock'},
  ]},
  { title:'Debugging', color:'#ffd43b', items:[
    {cmd:'TF_LOG=DEBUG terraform apply',        desc:'Verbose debug logging'},
    {cmd:'terraform console',                   desc:'Interactive expression evaluation'},
    {cmd:'terraform output',                    desc:'Show all outputs'},
    {cmd:'terraform output -json',              desc:'Outputs as JSON'},
    {cmd:'terraform show',                      desc:'Show current state'},
  ]},
  { title:'Workspaces', color:'#3dff7a', items:[
    {cmd:'terraform workspace new staging',     desc:'Create new workspace'},
    {cmd:'terraform workspace select prod',     desc:'Switch workspace'},
    {cmd:'terraform workspace list',            desc:'List workspaces'},
    {cmd:'${terraform.workspace}',              desc:'Access workspace name in HCL'},
  ]},
  { title:'Functions', color:'#ff8c42', items:[
    {cmd:'toset(["a","b","c"])',                desc:'Convert list to set'},
    {cmd:'tomap({k="v"})',                      desc:'Convert to map'},
    {cmd:'jsondecode(file("file.json"))',       desc:'Read+parse JSON file'},
    {cmd:'templatefile("tmpl.tpl", {k=v})',    desc:'Render template file'},
    {cmd:'cidrsubnet(cidr, 8, 1)',             desc:'Calculate subnet CIDR'},
    {cmd:'format("%-10s", var.name)',          desc:'String formatting'},
  ]},
];

// Export to window scope for dynamic script loading
window.TERRAFORM_CARDS = TERRAFORM_CARDS;
window.TERRAFORM_CHEAT = TERRAFORM_CHEAT;
