// ═══════════════════════════════════════════════════════
// AWS.JS — 55 verified cards, Beginner → Expert
// ═══════════════════════════════════════════════════════

const AWS_CARDS = [

  // ── IAM ─────────────────────────────────────────────
  {
    id:'aws-001', topic:'aws', category:'IAM', difficulty:1, isInterview:true,
    q:'What is AWS IAM and what are its four core components?',
    a:'Identity and Access Management. Controls who can do what.\nCore: Users, Groups, Roles, Policies.',
    explanation:'**Users**: human or application identities with long-term credentials (access key + secret). **Groups**: collections of users sharing policies. **Roles**: temporary identity assumed by AWS services, EC2 instances, Lambda, or external entities — no permanent credentials. **Policies**: JSON documents defining permissions (Allow/Deny on Actions and Resources). The root account should NEVER be used for daily operations.',
    example:`# Attach policy to user:
aws iam attach-user-policy --user-name alice \
  --policy-arn arn:aws:iam::aws:policy/ReadOnlyAccess

# IAM Policy JSON structure:
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": ["s3:GetObject", "s3:PutObject"],
    "Resource": "arn:aws:s3:::mybucket/*"
  }]
}`,
    interviewTip:'Always mention: principle of least privilege, use Roles over Users for services, enable MFA, never use root account. Know: trust policy (who can assume) vs permission policy (what they can do).'
  },
  {
    id:'aws-002', topic:'aws', category:'IAM', difficulty:2, isInterview:true,
    q:'What is the difference between an IAM Role and an IAM User?',
    a:'User: permanent credentials (humans/apps).\nRole: temporary credentials assumed by services/instances — no long-term keys.',
    explanation:'**IAM User** has permanent Access Key ID + Secret — risky if leaked, must be rotated manually. **IAM Role** has no permanent credentials. When assumed, AWS STS issues temporary credentials (15min–12h, auto-rotated). EC2 instance profiles attach roles to instances — the application gets credentials automatically from instance metadata without any hardcoded keys.',
    example:`# EC2 instance profile (role - preferred):
aws ec2 run-instances \
  --iam-instance-profile Name=MyAppRole ...
# Inside EC2, SDK auto-fetches credentials:
# http://169.254.169.254/latest/meta-data/iam/...

# Assume role cross-account:
aws sts assume-role \
  --role-arn arn:aws:iam::123456789:role/ReadOnly \
  --role-session-name audit-session`,
    interviewTip:'EC2 + Instance Profile = no keys on server. Never put Access Keys in code, .env files, or on EC2. STS (Security Token Service) issues the temporary creds. Federation with SAML/OIDC for SSO.'
  },
  {
    id:'aws-003', topic:'aws', category:'IAM', difficulty:3, isInterview:true,
    q:'What is IAM Policy evaluation order and how is a final Allow/Deny determined?',
    a:'1. Explicit Deny (wins always)\n2. Explicit Allow\n3. Implicit Deny (default)\nSCPs (Org) → Permission Boundaries → Identity policies → Resource policies',
    explanation:'AWS evaluates policies in this order: (1) **Explicit Deny** — any Deny anywhere = denied, period. (2) **AWS Organisations SCPs** — must allow at org level. (3) **Permission boundaries** — maximum permissions an identity can have. (4) **Identity-based policies** (attached to user/role). (5) **Resource-based policies** (S3 bucket policy). (6) **Session policies**. Default is implicit deny if nothing allows.',
    example:`# Permission boundary (limits max permissions):
aws iam put-user-permissions-boundary \
  --user-name developer \
  --permissions-boundary arn:aws:iam::aws:policy/PowerUserAccess

# Even if user has AdministratorAccess,
# they cannot exceed PowerUserAccess boundary

# SCP (Org level - prevent leaving region):
{
  "Effect": "Deny",
  "Action": "*",
  "Resource": "*",
  "Condition": {
    "StringNotEquals": {"aws:RequestedRegion": "eu-west-1"}
  }
}`,
    interviewTip:'The evaluation logic: Explicit Deny > Everything > Implicit Deny. Permission boundaries are often misunderstood — they limit the ceiling of permissions, not grant them.'
  },

  // ── EC2 ──────────────────────────────────────────────
  {
    id:'aws-004', topic:'aws', category:'EC2', difficulty:1, isInterview:true,
    q:'What are the main EC2 instance families and their use cases?',
    a:'t: burstable/cheap, m: general, c: compute, r: memory, i: storage, p/g: GPU',
    explanation:'**t3/t4g**: burstable, best for dev/small apps (CPU credits). **m6i/m7g**: balanced CPU+memory, general apps. **c6i/c7g**: compute-optimised, CPU-intensive (web servers, batch). **r6i**: memory-optimised (databases, in-memory cache, Elasticsearch). **i3/i4i**: storage-optimised (high IOPS, NVMe SSD). **p3/g4**: GPU (ML training, inference, video).',
    example:`# Launch t3.micro (free tier eligible):
aws ec2 run-instances \
  --image-id ami-0abcdef1234567890 \
  --instance-type t3.micro \
  --key-name my-keypair \
  --security-group-ids sg-xxx \
  --subnet-id subnet-xxx \
  --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=web-01}]'`,
    interviewTip:'Pricing models: On-Demand (pay per second/hour, no commitment), Reserved (1-3yr, 40-72% discount), Spot (up to 90% off, can be interrupted with 2-min notice), Savings Plans (flexible commitment). Graviton (ARM) instances: 20% cheaper, better perf/price.'
  },
  {
    id:'aws-005', topic:'aws', category:'EC2', difficulty:2, isInterview:true,
    q:'What is a Security Group vs a Network ACL (NACL)?',
    a:'Security Group: stateful, instance-level, allow-only rules.\nNACL: stateless, subnet-level, allow+deny rules, numbered order.',
    explanation:'**Security Group**: acts as virtual firewall at the instance (ENI) level. Stateful — return traffic automatically allowed. Only ALLOW rules. Changes take effect immediately. **NACL**: at the subnet boundary. Stateless — must explicitly allow inbound AND outbound. Supports ALLOW and DENY rules. Evaluated in ascending rule number order (first match wins). Default NACL allows all.',
    example:`# Security Group - allow HTTPS from anywhere:
aws ec2 authorize-security-group-ingress \
  --group-id sg-xxx \
  --protocol tcp --port 443 --cidr 0.0.0.0/0

# Allow DB access only from app SG (not CIDR):
aws ec2 authorize-security-group-ingress \
  --group-id sg-db \
  --source-group sg-app \
  --protocol tcp --port 5432`,
    interviewTip:'Security Groups are STATEFUL (response traffic auto-allowed). NACLs are STATELESS (must allow both directions). SGs reference each other by ID — best practice for DB SG to only allow from App SG.'
  },
  {
    id:'aws-006', topic:'aws', category:'EC2', difficulty:2, isInterview:false,
    q:'What is EC2 User Data and how is it used?',
    a:'Script that runs once at instance launch. Used to bootstrap: install packages, configure services, pull code.',
    explanation:'User Data is a script (bash or cloud-init) passed at launch time. It runs as root during the first boot. Use it to: install software, set configuration, start services, register with a configuration management system. For repeatability, prefer AMIs (baked images) or tools like Ansible. User Data is visible in instance metadata — never put secrets here.',
    example:`# User data script (runs at first boot):
#!/bin/bash
set -euo pipefail
yum update -y
yum install -y nginx
systemctl enable --now nginx
echo "<h1>Hello from $(hostname)</h1>" > /usr/share/nginx/html/index.html

# Pass at launch:
aws ec2 run-instances \
  --user-data file://bootstrap.sh ...`,
  },
  {
    id:'aws-007', topic:'aws', category:'EC2', difficulty:3, isInterview:true,
    q:'What is an Auto Scaling Group (ASG) and how does it work?',
    a:'Automatically maintains desired number of EC2 instances. Scales in/out based on policies (CPU, schedule, custom metrics).',
    explanation:'An ASG maintains a fleet of instances between min/max/desired counts. **Launch Template** (or Launch Configuration) defines the instance spec. **Scaling policies**: Target Tracking (keep CPU at 70%), Step Scaling (add 2 when CPU > 80%, add 4 when > 90%), Scheduled (scale up at 8am). **Health checks**: replace unhealthy instances automatically. Integrates with ALB — automatically registers/deregisters instances.',
    example:`# Create ASG:
aws autoscaling create-auto-scaling-group \
  --auto-scaling-group-name web-asg \
  --launch-template LaunchTemplateId=lt-xxx,Version='$Latest' \
  --min-size 2 --max-size 10 --desired-capacity 2 \
  --target-group-arns arn:aws:elasticloadbalancing:...

# Target tracking policy (keep at 70% CPU):
aws autoscaling put-scaling-policy \
  --policy-name cpu-target \
  --auto-scaling-group-name web-asg \
  --policy-type TargetTrackingScaling \
  --target-tracking-configuration '{"TargetValue":70,"PredefinedMetricSpecification":{"PredefinedMetricType":"ASGAverageCPUUtilization"}}'`,
    interviewTip:'ASG + ALB is the foundation of scalable AWS architecture. Key: Launch Template over Launch Configuration (supports multiple instance types, spot mix). Warm pools (pre-warm instances) for faster scale-out. Instance refresh for rolling AMI updates.'
  },

  // ── S3 ──────────────────────────────────────────────
  {
    id:'aws-008', topic:'aws', category:'S3', difficulty:1, isInterview:true,
    q:'What is S3 and what are its storage classes?',
    a:'Object storage. 11 nines durability.\nClasses: Standard, Standard-IA, One Zone-IA, Glacier Instant, Glacier Flexible, Glacier Deep Archive.',
    explanation:'S3 stores objects (files) in buckets up to 5TB each. Not a filesystem — objects accessed by key. **Standard**: frequent access. **Standard-IA** (Infrequent Access): cheaper storage, retrieval fee. **One Zone-IA**: single AZ, 20% cheaper than IA. **Glacier Instant**: archive with ms retrieval. **Glacier Flexible**: archive, minutes-hours retrieval. **Deep Archive**: cheapest, 12-48h retrieval. Use Lifecycle rules to auto-transition.',
    example:`# Upload/sync:
aws s3 cp file.txt s3://mybucket/path/file.txt
aws s3 sync ./dist s3://mybucket/website/ --delete

# Lifecycle rule (JSON):
{
  "Rules": [{
    "Status": "Enabled",
    "Transitions": [
      {"Days": 30, "StorageClass": "STANDARD_IA"},
      {"Days": 90, "StorageClass": "GLACIER"}
    ],
    "Expiration": {"Days": 365}
  }]
}`,
    interviewTip:'S3 is eventually consistent for list operations but strongly consistent for read-after-write (since Dec 2020). Bucket names globally unique. Pre-signed URLs for temporary access. S3 Event → Lambda is a very common serverless pattern.'
  },
  {
    id:'aws-009', topic:'aws', category:'S3', difficulty:2, isInterview:true,
    q:'How do you secure S3 buckets? What are common misconfigurations?',
    a:'Block Public Access (account + bucket level), bucket policies, IAM policies, encryption, access logging. Never make buckets public unintentionally.',
    explanation:'S3 security layers: (1) **Block Public Access** settings — enable at account level. (2) **Bucket Policy**: resource-based policy. (3) **IAM Policies**: identity-based. (4) **ACLs**: legacy, avoid. (5) **Encryption**: SSE-S3 (default), SSE-KMS (customer-managed keys), SSE-C, client-side. (6) **Access Logging**: audit who accessed what. Common misconfig: public bucket with sensitive data, no encryption, no versioning for critical data.',
    example:`# Block all public access (should be default):
aws s3api put-public-access-block \
  --bucket mybucket \
  --public-access-block-configuration \
    "BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true"

# Bucket policy - enforce HTTPS only:
{
  "Effect": "Deny",
  "Principal": "*",
  "Action": "s3:*",
  "Resource": "arn:aws:s3:::mybucket/*",
  "Condition": {"Bool": {"aws:SecureTransport": "false"}}
}`,
    interviewTip:'AWS Config rule "s3-bucket-public-read-prohibited" detects public buckets. S3 Access Analyzer flags public access. Macie detects sensitive data in S3. Know: VPC Endpoints for private S3 access without NAT.'
  },

  // ── VPC ──────────────────────────────────────────────
  {
    id:'aws-010', topic:'aws', category:'VPC', difficulty:2, isInterview:true,
    q:'What is a VPC and explain the difference between public and private subnets.',
    a:'VPC: isolated virtual network. Public subnet: has Internet Gateway route, instances can get public IPs. Private subnet: no direct internet, uses NAT Gateway for outbound.',
    explanation:'**VPC** (Virtual Private Cloud): your isolated network with a CIDR block (e.g. 10.0.0.0/16). **Public subnet**: Route table has a route `0.0.0.0/0 → Internet Gateway`. Instances can receive inbound connections from internet. **Private subnet**: Route table has `0.0.0.0/0 → NAT Gateway`. Instances can initiate outbound internet connections but cannot receive inbound. **DB subnet**: No internet route at all.',
    example:`# Classic 3-tier VPC:
VPC CIDR: 10.0.0.0/16

Public Subnets:   10.0.1.0/24, 10.0.2.0/24  → IGW
Private Subnets:  10.0.11.0/24, 10.0.12.0/24 → NAT GW
Database Subnets: 10.0.21.0/24, 10.0.22.0/24 → No route

# Load Balancer: public subnets
# App servers: private subnets
# Databases: database subnets`,
    interviewTip:'NAT Gateway costs money ($0.045/hr + data). One per AZ for HA. VPC Peering connects two VPCs (non-transitive). Transit Gateway for hub-and-spoke multi-VPC. VPC Endpoints for private AWS service access.'
  },
  {
    id:'aws-011', topic:'aws', category:'VPC', difficulty:3, isInterview:true,
    q:'What is a VPC Endpoint and why is it important?',
    a:'Private connection to AWS services (S3, DynamoDB, etc.) without traffic leaving AWS network. No NAT Gateway needed.',
    explanation:'Without VPC Endpoints, traffic from private subnets to S3/DynamoDB goes through NAT Gateway (costly, exits to internet). **Gateway Endpoint** (S3, DynamoDB): free, add to route table. **Interface Endpoint** (most other services): powered by PrivateLink, ENI in subnet, hourly charge. Benefits: no internet exposure, reduces NAT costs, better security posture.',
    example:`# Gateway endpoint for S3 (free):
aws ec2 create-vpc-endpoint \
  --vpc-id vpc-xxx \
  --service-name com.amazonaws.us-east-1.s3 \
  --route-table-ids rtb-xxx

# Interface endpoint for SSM:
aws ec2 create-vpc-endpoint \
  --vpc-id vpc-xxx \
  --vpc-endpoint-type Interface \
  --service-name com.amazonaws.us-east-1.ssm \
  --subnet-ids subnet-xxx`,
    interviewTip:'VPC Endpoints = keep traffic on AWS backbone. Required for compliance in many regulated environments. Also: use SSM Session Manager + VPC Endpoints to access private instances without bastion hosts.'
  },

  // ── LOAD BALANCING ──────────────────────────────────
  {
    id:'aws-012', topic:'aws', category:'Load Balancing', difficulty:2, isInterview:true,
    q:'What are the types of AWS load balancers and when do you use each?',
    a:'ALB: HTTP/HTTPS layer 7 routing. NLB: TCP/UDP layer 4, extreme performance. CLB: legacy, avoid.',
    explanation:'**ALB** (Application Load Balancer): HTTP/HTTPS, path-based routing (`/api/*` → one target group, `/web/*` → another), host-based routing, WebSocket, gRPC, native Kubernetes Ingress. **NLB** (Network Load Balancer): TCP/UDP/TLS, layer 4, handles millions of requests/sec, static IP, ultra-low latency. **GLB** (Gateway Load Balancer): for inline network appliances (firewalls). Use ALB for web apps, NLB for non-HTTP or extreme performance.',
    example:`# ALB with path-based routing:
# /api/* → api-target-group (port 8080)
# /     → frontend-target-group (port 3000)

aws elbv2 create-listener \
  --load-balancer-arn arn:... \
  --protocol HTTPS --port 443 \
  --default-actions Type=forward,TargetGroupArn=arn:...

# Target group health check:
aws elbv2 create-target-group \
  --name api-tg \
  --protocol HTTP --port 8080 \
  --health-check-path /health`,
    interviewTip:'ALB is the standard for web apps. Connection draining (deregistration delay): ALB waits 300s for in-flight requests before removing instance. Sticky sessions: ALB can route same user to same instance via cookie.'
  },

  // ── RDS ─────────────────────────────────────────────
  {
    id:'aws-013', topic:'aws', category:'RDS', difficulty:2, isInterview:true,
    q:'What is RDS and what are Multi-AZ vs Read Replicas?',
    a:'Managed relational DB. Multi-AZ: HA failover (synchronous standby). Read Replicas: read scaling (asynchronous, separate endpoint).',
    explanation:'**Multi-AZ**: synchronous replication to standby in another AZ. Automatic failover in 1-2min if primary fails. Same endpoint. **NOT** for read scaling — standby is not accessible. **Read Replicas**: asynchronous replication, has its own endpoint, used for read-heavy workloads. Can be in different regions. Can be promoted to standalone DB.',
    example:`# Create Multi-AZ RDS:
aws rds create-db-instance \
  --db-instance-identifier prod-mysql \
  --db-instance-class db.r6g.large \
  --engine mysql \
  --master-username admin \
  --master-user-password secret \
  --multi-az \
  --storage-encrypted

# Create Read Replica:
aws rds create-db-instance-read-replica \
  --db-instance-identifier prod-mysql-replica \
  --source-db-instance-identifier prod-mysql`,
    interviewTip:'Multi-AZ = HA (failover). Read Replica = performance (read scaling). Both together for production. RDS Aurora: up to 5x faster than MySQL, up to 15 read replicas, global database, serverless option.'
  },

  // ── LAMBDA ──────────────────────────────────────────
  {
    id:'aws-014', topic:'aws', category:'Lambda', difficulty:2, isInterview:true,
    q:'What is AWS Lambda and what are its key characteristics?',
    a:'Serverless compute. Run code without managing servers. Triggered by events. Pay per invocation and duration. 15 min max timeout.',
    explanation:'Lambda runs your function in response to events (API Gateway, S3 upload, SQS message, CloudWatch Events). You pay only when code runs (per 100ms). Auto-scales to thousands of concurrent executions. **Cold start**: first invocation takes longer (container init). Mitigation: provisioned concurrency, keep-warm pings, smaller packages. Limits: 15min timeout, 10GB memory, 250MB deployment package (unzipped), 512MB-10GB ephemeral storage.',
    example:`# Create function:
aws lambda create-function \
  --function-name process-upload \
  --runtime python3.12 \
  --role arn:aws:iam::xxx:role/lambda-role \
  --handler app.handler \
  --zip-file fileb://function.zip

# S3 trigger:
aws lambda add-permission \
  --function-name process-upload \
  --action lambda:InvokeFunction \
  --principal s3.amazonaws.com \
  --source-arn arn:aws:s3:::mybucket`,
    interviewTip:'Cold start mitigation: provisioned concurrency, Snap Start (Java), smaller bundles, Lambda SnapStart, keeping Lambda warm with EventBridge. Lambda@Edge runs at CloudFront edge locations. Know concurrency limits (1000 per region default).'
  },
  {
    id:'aws-015', topic:'aws', category:'Lambda', difficulty:3, isInterview:false,
    q:'What is the Lambda execution environment and what is a cold start?',
    a:'Lambda runs in a micro-VM (Firecracker). First invocation = cold start (container init, runtime init, handler init). Subsequent = warm start (reuse container).',
    explanation:'When Lambda is first invoked, AWS: (1) allocates a Firecracker micro-VM, (2) downloads and extracts your code, (3) initialises the runtime (Python/Node/etc.), (4) runs your handler. This takes 100ms–2s depending on language and package size. **Warm start**: reuses the existing container — only your handler function runs. Tip: code outside handler runs once (DB connection, SDK clients) — initialise there.',
    example:`# Best practice - init outside handler (runs once):
import boto3
# This runs on cold start only:
s3_client = boto3.client('s3')
db = connect_to_database()

def handler(event, context):
    # This runs on every invocation (warm):
    data = s3_client.get_object(...)
    return process(data)`,
  },

  // ── CLOUDWATCH ──────────────────────────────────────
  {
    id:'aws-016', topic:'aws', category:'CloudWatch', difficulty:2, isInterview:true,
    q:'What is CloudWatch and what are its main components?',
    a:'AWS monitoring. Components: Metrics, Logs, Alarms, Dashboards, Events/EventBridge, Container Insights.',
    explanation:'**Metrics**: time-series data from AWS services (EC2 CPU, RDS connections). Custom metrics via PutMetricData. **Logs**: centralised log storage from EC2, Lambda, ECS, etc. Log Groups → Log Streams → Log Events. **Alarms**: trigger on metric thresholds → SNS, Auto Scaling, Lambda. **Logs Insights**: query language for log analysis. **Container Insights**: EKS/ECS metrics. Default retention: never expires (set retention policy).',
    example:`# Push custom metric:
aws cloudwatch put-metric-data \
  --namespace MyApp \
  --metric-name RequestLatency \
  --value 150 --unit Milliseconds

# Create alarm (CPU > 80% for 2 periods):
aws cloudwatch put-metric-alarm \
  --alarm-name high-cpu \
  --metric-name CPUUtilization \
  --namespace AWS/EC2 \
  --threshold 80 \
  --comparison-operator GreaterThanThreshold \
  --evaluation-periods 2 --period 300 \
  --alarm-actions arn:aws:sns:...`,
    interviewTip:'CloudWatch Logs Insights is powerful for querying logs. Cost: logs storage is $0.03/GB. Set log retention. CloudWatch Contributor Insights for top-N analysis. X-Ray for distributed tracing.'
  },

  // ── ECS / EKS ───────────────────────────────────────
  {
    id:'aws-017', topic:'aws', category:'Containers', difficulty:3, isInterview:true,
    q:'What is the difference between ECS and EKS?',
    a:'ECS: AWS-native container orchestration, simpler, tighter AWS integration.\nEKS: managed Kubernetes, industry standard, more complex.',
    explanation:'**ECS** (Elastic Container Service): AWS-proprietary orchestration. Uses Tasks (like pods) and Services. Simpler to operate, native AWS integrations (IAM roles per task, ALB, CloudWatch). Two launch types: EC2 (you manage nodes) and Fargate (serverless, no node management). **EKS** (Elastic Kubernetes Service): managed Kubernetes control plane. Standard K8s API, portable, huge ecosystem, more complex. Also supports Fargate. Most enterprises standardise on K8s.',
    example:`# ECS Fargate (no EC2 to manage):
aws ecs register-task-definition \
  --family web-task \
  --network-mode awsvpc \
  --requires-compatibilities FARGATE \
  --cpu 256 --memory 512 \
  --container-definitions '[{
    "name":"web",
    "image":"myapp:latest",
    "portMappings":[{"containerPort":8080}],
    "logConfiguration":{
      "logDriver":"awslogs",
      "options":{
        "awslogs-group":"/ecs/web",
        "awslogs-region":"us-east-1"
      }
    }
  }]'`,
    interviewTip:'ECS Fargate = simplest path to production containers. EKS = when you need K8s ecosystem, multi-cloud portability, or already have K8s expertise. Fargate removes node patching. ECS Task IAM Role = per-task permissions (like K8s ServiceAccount + IRSA).'
  },

  // ── ROUTE 53 ────────────────────────────────────────
  {
    id:'aws-018', topic:'aws', category:'Route53', difficulty:2, isInterview:false,
    q:'What is Route 53 and what routing policies does it support?',
    a:'AWS DNS service. Routing policies: Simple, Weighted, Latency, Failover, Geolocation, Geoproximity, Multi-value.',
    explanation:'Route 53 is AWS\'s DNS and traffic management service. **Simple**: basic DNS, one or more values. **Weighted**: split traffic by percentage (A/B testing, blue-green). **Latency**: route to lowest-latency region. **Failover**: active-passive, health-check-based. **Geolocation**: route based on user\'s country/continent. **Geoproximity**: route based on geographic proximity with bias. **Multi-value**: returns multiple healthy records.',
    example:`# Weighted routing (A/B test):
# 90% to v1, 10% to v2:
aws route53 change-resource-record-sets \
  --hosted-zone-id Z123 \
  --change-batch '{
    "Changes": [
      {"Action":"UPSERT","ResourceRecordSet":{
        "Name":"app.example.com","Type":"A",
        "SetIdentifier":"v1","Weight":90,
        "AliasTarget":{"DNSName":"alb-v1.elb.amazonaws.com",...}
      }}
    ]
  }'`,
  },

  // ── CLOUDFORMATION / IaC ────────────────────────────
  {
    id:'aws-019', topic:'aws', category:'IaC', difficulty:3, isInterview:true,
    q:'What is AWS CloudFormation and how does it compare to Terraform?',
    a:'CloudFormation: AWS-native IaC, JSON/YAML, free, tightly integrated. Terraform: multi-cloud HCL, state file, provider ecosystem.',
    explanation:'**CloudFormation**: AWS-native, free service, YAML/JSON templates, supports all AWS resources day-one, Change Sets preview changes, Stack Sets for multi-account/region. **Terraform**: HashiCorp HCL, multi-cloud, state file management (local/S3), larger community, better for multi-cloud or non-AWS resources. CDK (Cloud Development Kit) generates CloudFormation from TypeScript/Python code.',
    example:`# CloudFormation template snippet:
AWSTemplateFormatVersion: '2010-09-09'
Parameters:
  InstanceType: {Type: String, Default: t3.micro}
Resources:
  WebServer:
    Type: AWS::EC2::Instance
    Properties:
      InstanceType: !Ref InstanceType
      ImageId: ami-0abcdef1234
      SecurityGroupIds: [!Ref WebSG]
Outputs:
  PublicIP:
    Value: !GetAtt WebServer.PublicIp`,
    interviewTip:'CloudFormation drift detection finds manual changes. StackSets for multi-account deployments. CDK is increasingly popular (write infra in Python/TypeScript). Terraform wins for multi-cloud or team familiarity.'
  },

  // ── SECRETS MANAGER ─────────────────────────────────
  {
    id:'aws-020', topic:'aws', category:'Security', difficulty:3, isInterview:true,
    q:'What is AWS Secrets Manager and how does it differ from SSM Parameter Store?',
    a:'Secrets Manager: designed for secrets, auto-rotation, higher cost. SSM Parameter Store: config + secrets, free tier, no auto-rotation.',
    explanation:'**Secrets Manager**: purpose-built for credentials. Auto-rotation (Lambda function rotates RDS/Redshift/DocumentDB passwords automatically). Replication across regions. Higher cost ($0.40/secret/month). **SSM Parameter Store**: hierarchical config store. Standard tier (free), Advanced (paid). SecureString parameters use KMS encryption. No auto-rotation. Use Secrets Manager for passwords/tokens that need rotation, Parameter Store for configuration values.',
    example:`# Secrets Manager - store and retrieve:
aws secretsmanager create-secret \
  --name prod/db/password \
  --secret-string '{"username":"admin","password":"s3cr3t"}'

# In application (Python):
import boto3, json
client = boto3.client('secretsmanager')
secret = json.loads(
  client.get_secret_value(SecretId='prod/db/password')['SecretString']
)
password = secret['password']

# Enable auto-rotation:
aws secretsmanager rotate-secret \
  --secret-id prod/db/password \
  --rotation-rules AutomaticallyAfterDays=30`,
    interviewTip:'Never store secrets in environment variables, code, or CloudFormation parameters in plaintext. Secrets Manager + Lambda rotation = automated credential hygiene. ECS/EKS can inject secrets directly as env vars from Secrets Manager.'
  },

  // ── CLOUDTRAIL ──────────────────────────────────────
  {
    id:'aws-021', topic:'aws', category:'Security', difficulty:2, isInterview:true,
    q:'What is AWS CloudTrail and why is it important for security?',
    a:'Records all API calls made in your AWS account. Who did what, when, from where. Essential for auditing, compliance, and incident response.',
    explanation:'CloudTrail logs every AWS API call: management events (create/delete resources), data events (S3 object access, Lambda invocations). Logs stored in S3, optionally sent to CloudWatch Logs. **CloudTrail Insights**: detects unusual API activity. Enabled by default for 90-day event history. Enable trails to S3 for long-term retention. Required for SOC2, PCI-DSS, HIPAA compliance.',
    example:`# Create trail (all regions):
aws cloudtrail create-trail \
  --name org-audit-trail \
  --s3-bucket-name audit-logs-bucket \
  --include-global-service-events \
  --is-multi-region-trail \
  --enable-log-file-validation

# Start logging:
aws cloudtrail start-logging --name org-audit-trail

# Query with Athena:
SELECT eventTime, userIdentity.arn, eventName, sourceIPAddress
FROM cloudtrail_logs
WHERE eventName = 'DeleteBucket'
ORDER BY eventTime DESC LIMIT 20`,
    interviewTip:'"Who deleted that S3 bucket?" → CloudTrail. Enable in all regions. S3 bucket must have CloudTrail write permission via bucket policy. Log file validation detects tampered logs. GuardDuty uses CloudTrail data for threat detection.'
  },

  // ── SQS / SNS ───────────────────────────────────────
  {
    id:'aws-022', topic:'aws', category:'Messaging', difficulty:2, isInterview:true,
    q:'What is the difference between SQS and SNS?',
    a:'SQS: queue (pull model, one consumer per message). SNS: pub/sub (push model, fan-out to multiple subscribers).',
    explanation:'**SQS** (Simple Queue Service): messages sit in queue until consumer polls and processes them. One consumer processes each message. Dead-letter queue for failed messages. **Standard** (at-least-once delivery, not ordered) vs **FIFO** (exactly-once, ordered). **SNS** (Simple Notification Service): publish-subscribe. One message → many subscribers (SQS, Lambda, email, HTTP). Fan-out pattern: SNS → multiple SQS queues.',
    example:`# Fan-out pattern: SNS → multiple SQS queues
# Order placed → notify: inventory, payments, email

# Create SNS topic:
aws sns create-topic --name order-events

# Subscribe SQS to SNS:
aws sns subscribe \
  --topic-arn arn:aws:sns:...:order-events \
  --protocol sqs \
  --notification-endpoint arn:aws:sqs:...:inventory-queue

# Publish event:
aws sns publish \
  --topic-arn arn:aws:sns:...:order-events \
  --message '{"orderId":"123","amount":99.99}'`,
    interviewTip:'SQS decouples producers and consumers. Visibility timeout: message hidden while being processed (prevent double-processing). Dead-letter queue: after max retries. SNS + SQS = fan-out. EventBridge for advanced event routing.'
  },

  // ── COST OPTIMIZATION ───────────────────────────────
  {
    id:'aws-023', topic:'aws', category:'Cost', difficulty:3, isInterview:true,
    q:'What are key strategies for AWS cost optimisation?',
    a:'Right-sizing, Reserved Instances/Savings Plans, Spot Instances, S3 lifecycle, auto-scaling, delete unused resources.',
    explanation:'**Right-sizing**: match instance type to actual usage (AWS Compute Optimizer). **Reserved Instances/Savings Plans**: 40-72% discount for 1-3yr commitment. **Spot Instances**: up to 90% off for interruptible workloads (batch, CI/CD, stateless). **S3 lifecycle**: auto-transition to cheaper tiers. **Auto-scaling**: scale down at night. **Cost Allocation Tags**: track costs by team/project. **AWS Cost Explorer**: analyse spend trends.',
    example:`# Cost Optimizer recommendations:
aws compute-optimizer get-ec2-instance-recommendations

# Spot Instance for CI/CD (interruptible OK):
aws ec2 request-spot-instances \
  --instance-count 5 \
  --type one-time \
  --launch-specification '{"ImageId":"ami-xxx","InstanceType":"c5.xlarge"}'

# Tag resources for cost tracking:
aws ec2 create-tags \
  --resources i-xxx \
  --tags Key=Team,Value=backend Key=Env,Value=prod`,
    interviewTip:'Mention: AWS Trusted Advisor (cost checks), Compute Optimizer (right-sizing), Cost Anomaly Detection (alert on unexpected spend), Savings Plans vs Reserved Instances (Savings Plans more flexible). Graviton ARM instances: 20% better price-performance.'
  },

  // ── ADVANCED ────────────────────────────────────────
  {
    id:'aws-024', topic:'aws', category:'Advanced', difficulty:4, isInterview:true,
    q:'What is AWS Organizations and why is multi-account architecture recommended?',
    a:'Organizations: manage multiple AWS accounts centrally with SCPs. Multi-account: blast radius, billing, compliance, environment isolation.',
    explanation:'**AWS Organizations**: manage accounts hierarchically in OUs (Org Units). Apply **SCPs** (Service Control Policies) to limit what accounts can do (e.g. deny leaving region). **Consolidated billing**. Why multi-account: (1) **Blast radius**: mistake in dev can\'t affect prod. (2) **Security**: strong isolation boundary. (3) **Compliance**: separate accounts for regulated data. (4) **Cost visibility**: per-account billing. Landing Zone (Control Tower) automates multi-account setup.',
    example:`# OU Structure:
Root
├── Security OU
│   ├── Audit account (CloudTrail, Config)
│   └── Log archive account
├── Infrastructure OU
│   └── Shared services account
├── Workloads OU
│   ├── Production OU
│   │   └── prod-account
│   └── Dev OU
│       └── dev-account

# SCP - deny non-approved regions:
{"Effect":"Deny","Action":"*","Resource":"*",
 "Condition":{"StringNotEquals":
   {"aws:RequestedRegion":["us-east-1","eu-west-1"]}}}`,
    interviewTip:'Recommended: separate accounts for prod, dev, staging, security, logging. AWS Control Tower automates Landing Zone setup. AWS SSO (IAM Identity Center) for centralised access to all accounts.'
  },
  {
    id:'aws-025', topic:'aws', category:'Advanced', difficulty:4, isInterview:true,
    q:'What is the AWS Well-Architected Framework?',
    a:'Six pillars: Operational Excellence, Security, Reliability, Performance Efficiency, Cost Optimisation, Sustainability.',
    explanation:'AWS Well-Architected Framework guides building robust systems. **Operational Excellence**: automate operations, IaC, small frequent changes. **Security**: defence in depth, least privilege, encryption everywhere, audit trails. **Reliability**: multiple AZs, auto-recovery, chaos engineering. **Performance Efficiency**: right resources, serverless, global distribution. **Cost Optimisation**: consumption model, right-sizing, spot. **Sustainability**: reduce environmental impact.',
    example:`# Well-Architected Review:
aws wellarchitected create-workload \
  --workload-name "MyApp Production" \
  --description "Core banking service" \
  --environment PRODUCTION \
  --aws-regions us-east-1 eu-west-1 \
  --lenses wellarchitected

# Review pillars and get improvement plan:
aws wellarchitected list-answers \
  --workload-id xxx \
  --lens-alias wellarchitected \
  --pillar-id security`,
    interviewTip:'Know all 6 pillars and 2-3 key principles of each. The Well-Architected Tool in AWS console conducts free reviews. Common interview: "Design a highly available, scalable architecture for X" — answer using WAF principles.'
  },
];

// ── AWS CHEATSHEET ──────────────────────────────────────
const AWS_CHEAT = [
  { title:'IAM', color:'#ff9900', items:[
    {cmd:'aws iam list-users',                       desc:'List all IAM users'},
    {cmd:'aws iam get-user --user-name alice',       desc:'Get user details'},
    {cmd:'aws sts get-caller-identity',             desc:'Who am I? (current identity)'},
    {cmd:'aws sts assume-role --role-arn arn:...',  desc:'Assume IAM role'},
    {cmd:'aws iam simulate-principal-policy',       desc:'Test if action is allowed'},
  ]},
  { title:'EC2', color:'#ff8c42', items:[
    {cmd:'aws ec2 describe-instances --filters Name=tag:Name,Values=web*', desc:'Find instances by tag'},
    {cmd:'aws ec2 start-instances --instance-ids i-xxx',  desc:'Start instance'},
    {cmd:'aws ec2 stop-instances --instance-ids i-xxx',   desc:'Stop instance'},
    {cmd:'aws ec2 describe-security-groups',              desc:'List security groups'},
    {cmd:'aws ec2 describe-vpcs',                         desc:'List VPCs'},
  ]},
  { title:'S3', color:'#3dff7a', items:[
    {cmd:'aws s3 ls s3://bucket',                   desc:'List bucket contents'},
    {cmd:'aws s3 cp file.txt s3://bucket/path/',    desc:'Upload file'},
    {cmd:'aws s3 sync ./dist s3://bucket/ --delete',desc:'Sync directory'},
    {cmd:'aws s3 presign s3://bucket/file --expires-in 3600', desc:'Generate pre-signed URL'},
    {cmd:'aws s3 rb s3://bucket --force',           desc:'Delete bucket + contents'},
  ]},
  { title:'CloudWatch', color:'#4d9fff', items:[
    {cmd:'aws logs describe-log-groups',            desc:'List log groups'},
    {cmd:'aws logs tail /aws/lambda/fn --follow',   desc:'Follow Lambda logs'},
    {cmd:'aws cloudwatch get-metric-statistics ...',desc:'Get metric data'},
    {cmd:'aws cloudwatch describe-alarms',          desc:'List alarms'},
  ]},
  { title:'ECS / Lambda', color:'#b066ff', items:[
    {cmd:'aws ecs list-clusters',                   desc:'List ECS clusters'},
    {cmd:'aws ecs describe-services --cluster c --services s', desc:'Service details'},
    {cmd:'aws ecs update-service --force-new-deployment', desc:'Force redeploy'},
    {cmd:'aws lambda list-functions',               desc:'List Lambda functions'},
    {cmd:'aws lambda invoke --function-name fn out.json', desc:'Invoke Lambda'},
  ]},
  { title:'CLI Tips', color:'#ffd43b', items:[
    {cmd:'aws configure',                           desc:'Set up credentials/region'},
    {cmd:'aws configure --profile prod',            desc:'Named profile'},
    {cmd:'AWS_PROFILE=prod aws s3 ls',              desc:'Use named profile'},
    {cmd:'aws ec2 describe-instances --output table',desc:'Table output'},
    {cmd:'aws ... --query "Reservations[].Instances[].InstanceId"', desc:'JMESPath filter'},
  ]},
];

// Export to window scope for dynamic script loading
window.AWS_CARDS = AWS_CARDS;
window.AWS_CHEAT = AWS_CHEAT;
