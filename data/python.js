// ═══════════════════════════════════════════════════════
// PYTHON.JS — 45 verified cards, Beginner → Expert
// ═══════════════════════════════════════════════════════

const PYTHON_CARDS = [

  // ── BASICS ──────────────────────────────────────────
  {
    id:'py-001', topic:'python', category:'Basics', difficulty:1, isInterview:false,
    q:'How do you run a Python script and check Python version?',
    a:'python3 script.py\npython3 --version\nUse python3 explicitly to avoid python2 ambiguity.',
    explanation:'Always use `python3` explicitly — `python` may point to Python 2 on older systems. Use `#!/usr/bin/env python3` as the shebang for scripts. Virtual environments (`venv`) isolate project dependencies. `pyenv` manages multiple Python versions on the same machine.',
    example:`python3 --version              # Python 3.12.x
python3 script.py
chmod +x script.py && ./script.py  # if shebang set

# Create virtual environment:
python3 -m venv .venv
source .venv/bin/activate    # Linux/Mac
.venv\\Scripts\\activate       # Windows
pip install requests
pip freeze > requirements.txt`
  },
  {
    id:'py-002', topic:'python', category:'Basics', difficulty:1, isInterview:false,
    q:'What are the main Python data structures? When do you use each?',
    a:'list: ordered, mutable sequence\ntuple: immutable sequence\ndict: key-value mapping\nset: unique unordered values',
    explanation:'**list**: ordered, mutable, allows duplicates — for sequences you modify. **tuple**: immutable — for fixed data, function returns, dict keys. **dict**: O(1) lookup by key — for mapping, config. **set**: unique values, O(1) membership check — for deduplication, intersection/union. In Python 3.7+, dicts maintain insertion order.',
    example:`# list - ordered, mutable:
servers = ["web1", "web2", "db1"]
servers.append("web3")

# dict - key-value:
config = {"host": "localhost", "port": 5432, "db": "prod"}
config["timeout"] = 30

# set - unique values:
deployed = {"web1", "web2"}
failed = {"web2", "web3"}
problem = deployed & failed   # intersection: {"web2"}

# tuple - immutable:
REGIONS = ("us-east-1", "eu-west-1")`
  },
  {
    id:'py-003', topic:'python', category:'Scripting', difficulty:2, isInterview:false,
    q:'How do you run shell commands from Python?',
    a:'subprocess.run() is the modern way. Avoid os.system() (no output capture) and shell=True (injection risk).',
    explanation:'`subprocess.run()` (Python 3.5+) is the standard. `capture_output=True` captures stdout/stderr. `check=True` raises `CalledProcessError` if exit code ≠ 0. `text=True` decodes output as string. Avoid `shell=True` with user input — use list form to prevent shell injection. `subprocess.Popen` for streaming/interactive processes.',
    example:`import subprocess

# Simple command:
result = subprocess.run(
    ["git", "rev-parse", "HEAD"],
    capture_output=True, text=True, check=True
)
print(result.stdout.strip())    # git SHA

# Check if service running:
result = subprocess.run(
    ["systemctl", "is-active", "nginx"],
    capture_output=True, text=True
)
is_running = result.returncode == 0

# Stream output (for long commands):
with subprocess.Popen(["tail", "-f", "/var/log/app.log"],
                       stdout=subprocess.PIPE, text=True) as p:
    for line in p.stdout:
        print(line, end="")`
  },
  {
    id:'py-004', topic:'python', category:'Files', difficulty:1, isInterview:false,
    q:'How do you read, write, and work with files in Python?',
    a:'with open(path, mode) as f: — always use context manager for auto-close.\nModes: r, w, a, rb, wb',
    explanation:'Always use `with open()` — it automatically closes the file even on exception. Modes: `r` = read, `w` = write (overwrite), `a` = append, `b` = binary. `read()` = entire file as string. `readlines()` = list of lines. `readline()` = one line. For large files, iterate line by line: `for line in f:`.',
    example:`# Read entire file:
with open("/etc/hosts", "r") as f:
    content = f.read()

# Read line by line (memory efficient for large files):
with open("/var/log/app.log", "r") as f:
    for line in f:
        if "ERROR" in line:
            print(line.strip())

# Write:
with open("output.txt", "w") as f:
    f.write("line 1\n")
    f.writelines(["line 2\n", "line 3\n"])

# Append:
with open("log.txt", "a") as f:
    f.write(f"[{datetime.now()}] Event\n")`
  },
  {
    id:'py-005', topic:'python', category:'Files', difficulty:2, isInterview:false,
    q:'How do you work with paths using `pathlib`?',
    a:'pathlib.Path is the modern, cross-platform way to handle file paths. Replaces os.path.',
    explanation:'`pathlib.Path` treats paths as objects with methods, not strings. Cross-platform (handles `/` vs `\\`). Key methods: `exists()`, `is_file()`, `is_dir()`, `mkdir()`, `glob()`, `read_text()`, `write_text()`. Path concatenation with `/` operator. `Path(__file__).parent` gets the script\'s directory.',
    example:`from pathlib import Path

config = Path("/etc/myapp/config.yaml")
config.exists()          # True/False
config.parent            # Path("/etc/myapp")
config.stem              # "config"
config.suffix            # ".yaml"

# Create directory tree:
log_dir = Path("/var/log/myapp")
log_dir.mkdir(parents=True, exist_ok=True)

# Glob:
for f in Path("/var/log").glob("*.log"):
    print(f.name, f.stat().st_size)

# Script-relative path:
data_dir = Path(__file__).parent / "data"
config = data_dir / "settings.yaml"`
  },
  {
    id:'py-006', topic:'python', category:'Data', difficulty:2, isInterview:false,
    q:'How do you parse YAML and JSON in Python?',
    a:'json: built-in stdlib module.\nyaml: pip install pyyaml. Use yaml.safe_load() not yaml.load().',
    explanation:'**JSON**: built-in `json` module. `json.loads()` parses string. `json.load()` reads from file. `json.dumps()` serialises to string. `json.dump()` writes to file. `indent=2` for pretty-print. **YAML**: `pyyaml` package. Always use `yaml.safe_load()` — `yaml.load()` can execute arbitrary code. `yaml.dump()` to serialise.',
    example:`import json, yaml

# JSON:
with open("config.json") as f:
    config = json.load(f)
print(json.dumps(config, indent=2))

# Parse API response:
data = json.loads('{"status": "ok", "count": 42}')

# YAML:
with open("values.yaml") as f:
    values = yaml.safe_load(f)

# Write YAML:
with open("output.yaml", "w") as f:
    yaml.dump({"host": "localhost", "port": 8080}, f, default_flow_style=False)`
  },
  {
    id:'py-007', topic:'python', category:'AWS', difficulty:2, isInterview:true,
    q:'What is Boto3 and how do you use it for common AWS tasks?',
    a:'Boto3 is the AWS SDK for Python. Use boto3.client() for service APIs and boto3.resource() for OO interface.',
    explanation:'**boto3.client()**: low-level service API, maps 1:1 to AWS API calls. **boto3.resource()**: higher-level OO interface (S3 bucket objects, EC2 instance objects). Credentials: uses same chain as AWS CLI (env vars → `~/.aws/credentials` → instance profile). Always use IAM roles in production — never hardcode credentials.',
    example:`import boto3

# S3 upload:
s3 = boto3.client('s3')
s3.upload_file('backup.tar.gz', 'mybucket', 'backups/backup.tar.gz')

# List EC2 instances with tag:
ec2 = boto3.resource('ec2')
instances = ec2.instances.filter(
    Filters=[{'Name': 'tag:Env', 'Values': ['production']},
             {'Name': 'instance-state-name', 'Values': ['running']}]
)
for i in instances:
    print(i.id, i.instance_type, i.private_ip_address)

# Read from Secrets Manager:
sm = boto3.client('secretsmanager')
secret = json.loads(sm.get_secret_value(SecretId='prod/db')['SecretString'])`,
    interviewTip:'Know: pagination with paginators (`client.get_paginator()`), waiters (`ec2.wait_until_running()`), error handling with `botocore.exceptions.ClientError`. Regions: specify explicitly or use environment/config.'
  },
  {
    id:'py-008', topic:'python', category:'AWS', difficulty:3, isInterview:false,
    q:'How do you handle pagination in Boto3 API calls?',
    a:'Use paginators for APIs that return truncated results. Never assume all results come back in one call.',
    explanation:'AWS APIs return results in pages (e.g., `ListObjects` returns max 1000 objects). Without pagination you miss results. `get_paginator()` handles pagination automatically. Always use paginators for: list operations, describe operations with potentially large result sets.',
    example:`import boto3

s3 = boto3.client('s3')

# Paginator - gets ALL objects automatically:
paginator = s3.get_paginator('list_objects_v2')
pages = paginator.paginate(Bucket='mybucket', Prefix='logs/')

all_objects = []
for page in pages:
    all_objects.extend(page.get('Contents', []))

print(f"Total objects: {len(all_objects)}")

# EC2 instances across all pages:
ec2 = boto3.client('ec2')
paginator = ec2.get_paginator('describe_instances')
for page in paginator.paginate():
    for reservation in page['Reservations']:
        for instance in reservation['Instances']:
            print(instance['InstanceId'])`
  },
  {
    id:'py-009', topic:'python', category:'HTTP', difficulty:2, isInterview:false,
    q:'How do you make HTTP requests in Python with the `requests` library?',
    a:'import requests\nrequests.get/post/put/delete(url, headers=..., json=..., timeout=...)',
    explanation:'`requests` is the de-facto HTTP library. Always set `timeout` — otherwise requests can hang forever. `response.raise_for_status()` raises exception for 4xx/5xx responses. `json={}` auto-serialises and sets Content-Type. For high-performance: `httpx` supports async, `aiohttp` for async.',
    example:`import requests

# GET request:
resp = requests.get(
    "https://api.github.com/repos/python/cpython",
    headers={"Authorization": f"token {TOKEN}"},
    timeout=10
)
resp.raise_for_status()    # raises on 4xx/5xx
data = resp.json()

# POST with JSON body:
resp = requests.post(
    "https://api.example.com/deployments",
    json={"version": "1.2.3", "environment": "production"},
    headers={"X-API-Key": API_KEY},
    timeout=30
)

# Session for multiple requests (connection pooling):
session = requests.Session()
session.headers.update({"Authorization": f"Bearer {TOKEN}"})`
  },
  {
    id:'py-010', topic:'python', category:'Error Handling', difficulty:2, isInterview:false,
    q:'How do you handle errors and exceptions in Python for robust DevOps scripts?',
    a:'try/except/finally. Catch specific exceptions. Log errors. Use sys.exit(1) on fatal errors.',
    explanation:'Catch **specific** exceptions — not bare `except:` which catches everything including KeyboardInterrupt. `finally:` always runs (cleanup). `except Exception as e:` catches most errors. Log errors properly rather than just `print`. Use `sys.exit(1)` to signal failure to the calling process (CI/CD pipeline will detect non-zero exit code).',
    example:`import sys, logging

logging.basicConfig(level=logging.INFO,
                    format='%(asctime)s %(levelname)s %(message)s')

def deploy(version):
    try:
        result = subprocess.run(
            ["kubectl", "set", "image", f"deployment/app=myapp:{version}"],
            capture_output=True, text=True, check=True
        )
        logging.info(f"Deployed {version}: {result.stdout.strip()}")
    except subprocess.CalledProcessError as e:
        logging.error(f"Deploy failed: {e.stderr}")
        sys.exit(1)     # signal failure to CI/CD
    except FileNotFoundError:
        logging.error("kubectl not found in PATH")
        sys.exit(1)
    except KeyboardInterrupt:
        logging.info("Interrupted by user")
        sys.exit(130)`
  },
  {
    id:'py-011', topic:'python', category:'CLI', difficulty:2, isInterview:true,
    q:'How do you build a CLI tool with Python using argparse?',
    a:'import argparse. Define parser, add_argument for flags, parse_args() to parse. Auto-generates --help.',
    explanation:'`argparse` (stdlib) is the standard for CLI argument parsing. `add_argument` defines arguments. `type=int` auto-converts. `required=True` for mandatory args. `action="store_true"` for boolean flags. `nargs="+"` for variable number of args. `subparsers` for subcommands (`git commit`, `git push` style).',
    example:`import argparse

parser = argparse.ArgumentParser(
    description='Deploy application to Kubernetes'
)
parser.add_argument('version', help='Image version to deploy')
parser.add_argument('--namespace', '-n', default='default', help='K8s namespace')
parser.add_argument('--dry-run', action='store_true', help='Dry run mode')
parser.add_argument('--replicas', type=int, default=2)
parser.add_argument('--env', choices=['staging', 'production'], required=True)

args = parser.parse_args()

# Usage:
# python deploy.py v1.2.3 --env production --namespace prod
if args.dry_run:
    print(f"Would deploy {args.version} to {args.env}")`
  },
  {
    id:'py-012', topic:'python', category:'Environment', difficulty:2, isInterview:false,
    q:'How do you manage environment variables in Python?',
    a:'os.environ.get("KEY", default) — always use .get() with a default, never access directly.',
    explanation:'`os.environ["KEY"]` raises `KeyError` if missing. `os.environ.get("KEY", "default")` is safe. `python-dotenv` loads `.env` files for local development. `required_vars` pattern validates all needed vars at startup. Never log environment variables — they often contain secrets.',
    example:`import os
from dotenv import load_dotenv  # pip install python-dotenv

load_dotenv()   # loads .env file in local dev

# Safe access:
DB_HOST = os.environ.get("DB_HOST", "localhost")
DB_PORT = int(os.environ.get("DB_PORT", "5432"))

# Required variables - validate at startup:
REQUIRED = ["AWS_REGION", "DB_PASSWORD", "API_KEY"]
missing = [v for v in REQUIRED if not os.environ.get(v)]
if missing:
    print(f"Missing required env vars: {missing}")
    sys.exit(1)

# All env vars (careful with secrets):
# for k, v in os.environ.items(): print(k)  # don't log values!`
  },
  {
    id:'py-013', topic:'python', category:'AWS', difficulty:3, isInterview:true,
    q:'How do you write a Python Lambda function for AWS?',
    a:'Handler function: def handler(event, context).\nReturn dict with statusCode + body for API Gateway. Use context.get_remaining_time_in_millis() for time-awareness.',
    explanation:'Lambda function signature: `def handler(event, context)`. `event`: trigger data (dict). `context`: runtime info (function name, request ID, remaining time). For API Gateway: return `{"statusCode": 200, "body": json.dumps(data)}`. Logging: use Python `logging` module — output goes to CloudWatch. Cold starts: init code outside handler runs once.',
    example:`import json, boto3, logging

logger = logging.getLogger()
logger.setLevel(logging.INFO)

# Init outside handler (warm start reuse):
s3 = boto3.client('s3')
BUCKET = os.environ['BUCKET_NAME']

def handler(event, context):
    logger.info(f"Event: {json.dumps(event)}")
    logger.info(f"Remaining time: {context.get_remaining_time_in_millis()}ms")

    try:
        # S3 trigger:
        key = event['Records'][0]['s3']['object']['key']
        response = s3.get_object(Bucket=BUCKET, Key=key)
        data = json.loads(response['Body'].read())
        # process data...
        return {"statusCode": 200, "body": json.dumps({"processed": key})}
    except Exception as e:
        logger.error(f"Error: {e}")
        raise  # Lambda will retry if configured`,
    interviewTip:'Lambda best practices: init outside handler, use env vars for config, use Powertools for Tracer/Logger/Metrics, handle exceptions (raise = retry, return error = no retry), set memory to what you need (more memory = more CPU).'
  },
  {
    id:'py-014', topic:'python', category:'Scripting', difficulty:3, isInterview:false,
    q:'How do you work with the Kubernetes API from Python?',
    a:'pip install kubernetes\nUse client.CoreV1Api(), AppsV1Api() etc. Load config with config.load_kube_config() or config.load_incluster_config()',
    explanation:'`kubernetes` Python client mirrors the K8s API. Outside cluster: `config.load_kube_config()` uses `~/.kube/config`. Inside a pod: `config.load_incluster_config()` uses the pod\'s ServiceAccount. Common APIs: `CoreV1Api` (pods, services, configmaps), `AppsV1Api` (deployments), `BatchV1Api` (jobs). Watch for events with `Watch`.',
    example:`from kubernetes import client, config, watch

# Outside cluster:
config.load_kube_config()
# Inside cluster (in a pod):
# config.load_incluster_config()

v1 = client.CoreV1Api()
apps = client.AppsV1Api()

# List pods:
pods = v1.list_namespaced_pod(namespace="production")
for pod in pods.items:
    print(pod.metadata.name, pod.status.phase)

# Update deployment image:
apps.patch_namespaced_deployment(
    name="myapp", namespace="production",
    body={"spec": {"template": {"spec": {"containers": [
        {"name": "app", "image": f"myapp:{VERSION}"}
    ]}}}}
)

# Watch pod events:
w = watch.Watch()
for event in w.stream(v1.list_namespaced_pod, namespace="prod"):
    print(event['type'], event['object'].metadata.name)`
  },
  {
    id:'py-015', topic:'python', category:'Advanced', difficulty:4, isInterview:true,
    q:'How do you write async Python for high-concurrency DevOps tooling (e.g., checking 100 servers simultaneously)?',
    a:'asyncio + aiohttp for concurrent HTTP. Use asyncio.gather() to run tasks in parallel. Much faster than sequential requests.',
    explanation:'Sequential: check 100 servers × 1s timeout = 100s. **Async**: check all 100 simultaneously = ~1s. `asyncio` is the event loop. `aiohttp` is async HTTP. `asyncio.gather(*coros)` runs coroutines concurrently. For subprocess: `asyncio.create_subprocess_exec`. Use `asyncio.Semaphore` to limit concurrency.',
    example:`import asyncio, aiohttp

async def check_server(session, url):
    try:
        async with session.get(url, timeout=aiohttp.ClientTimeout(total=5)) as resp:
            return {"url": url, "status": resp.status, "ok": resp.status == 200}
    except Exception as e:
        return {"url": url, "status": None, "ok": False, "error": str(e)}

async def check_all(urls):
    sem = asyncio.Semaphore(20)  # max 20 concurrent
    async with aiohttp.ClientSession() as session:
        async def bounded_check(url):
            async with sem:
                return await check_server(session, url)
        return await asyncio.gather(*[bounded_check(url) for url in urls])

# Run:
results = asyncio.run(check_all(server_urls))
failed = [r for r in results if not r["ok"]]
print(f"{len(failed)}/{len(results)} servers down")`
  },
];

// ── PYTHON CHEATSHEET ────────────────────────────────────
const PYTHON_CHEAT = [
  { title:'DevOps Essentials', color:'#ffd43b', items:[
    {cmd:'subprocess.run(["cmd","arg"], capture_output=True, text=True, check=True)', desc:'Run shell command safely'},
    {cmd:'result.stdout.strip()',                    desc:'Get command output'},
    {cmd:'sys.exit(1)',                              desc:'Signal failure to CI/CD'},
    {cmd:'os.environ.get("KEY", "default")',         desc:'Safe env var access'},
    {cmd:'Path("/etc/app/config.yaml").read_text()', desc:'Read file with pathlib'},
  ]},
  { title:'AWS / Boto3', color:'#ff9900', items:[
    {cmd:'boto3.client("s3") / boto3.resource("ec2")', desc:'Create AWS service client'},
    {cmd:'s3.upload_file("local.txt","bucket","key")', desc:'Upload to S3'},
    {cmd:'paginator = client.get_paginator("list_objects_v2")', desc:'Paginate AWS results'},
    {cmd:'sm.get_secret_value(SecretId="prod/db")',  desc:'Get secret from Secrets Manager'},
    {cmd:'ec2.instances.filter(Filters=[...])',      desc:'Filter EC2 instances'},
  ]},
  { title:'Files & Data', color:'#4ecdc4', items:[
    {cmd:'with open("f") as f: data = f.read()',     desc:'Read file (auto-close)'},
    {cmd:'json.loads(s) / json.dumps(d, indent=2)',  desc:'Parse / pretty-print JSON'},
    {cmd:'yaml.safe_load(f)',                        desc:'Parse YAML safely'},
    {cmd:'Path("dir").glob("**/*.log")',             desc:'Recursive glob for log files'},
    {cmd:'Path("dir").mkdir(parents=True, exist_ok=True)', desc:'Create directory tree'},
  ]},
  { title:'HTTP / APIs', color:'#b066ff', items:[
    {cmd:'requests.get(url, timeout=10)',            desc:'HTTP GET with timeout'},
    {cmd:'response.raise_for_status()',              desc:'Raise on 4xx/5xx'},
    {cmd:'requests.post(url, json={...})',           desc:'POST with JSON body'},
    {cmd:'session = requests.Session()',             desc:'Reuse connections'},
  ]},
  { title:'Async', color:'#3dff7a', items:[
    {cmd:'asyncio.run(main())',                      desc:'Run async entry point'},
    {cmd:'await asyncio.gather(*tasks)',             desc:'Run coroutines concurrently'},
    {cmd:'asyncio.Semaphore(20)',                    desc:'Limit concurrency'},
    {cmd:'async with aiohttp.ClientSession() as s:', desc:'Async HTTP session'},
  ]},
];

// Export to window scope for dynamic script loading
window.PYTHON_CARDS = PYTHON_CARDS;
window.PYTHON_CHEAT = PYTHON_CHEAT;
