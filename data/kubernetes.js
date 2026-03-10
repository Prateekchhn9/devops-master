// ═══════════════════════════════════════════════════════
// KUBERNETES.JS — 50 verified cards, Beginner → Expert
// ═══════════════════════════════════════════════════════

const K8S_CARDS = [
  {id:'k8s-001',topic:'kubernetes',category:'Concepts',difficulty:1,isInterview:true,
    q:'What is Kubernetes and what problem does it solve?',
    a:'Container orchestration platform. Automates deployment, scaling, self-healing, and networking of containerised apps.',
    explanation:'Without Kubernetes, running containers in production means manually deciding which host to run each on, restarting crashed containers, load balancing, rolling updates, and scaling. Kubernetes automates all of this. It treats your cluster as one big computer and handles scheduling, health monitoring, service discovery, and configuration management.',
    example:`# Kubernetes handles:
- "Run 3 replicas of my app"         → ReplicaSet
- "Restart if it crashes"            → Self-healing
- "Expose it on a stable address"    → Service
- "Roll out a new version safely"    → Deployment
- "Scale up when traffic spikes"     → HPA
- "Store DB passwords securely"      → Secrets`,
    interviewTip:'Entry-level question. Key points: declarative (you describe desired state), self-healing (restarts failed pods), horizontal scaling, service discovery, rolling updates. Mention: it\'s the industry standard for container orchestration.'},

  {id:'k8s-002',topic:'kubernetes',category:'Architecture',difficulty:2,isInterview:true,
    q:'What are the components of a Kubernetes control plane?',
    a:'API Server, etcd, Scheduler, Controller Manager, Cloud Controller Manager.',
    explanation:'**API Server**: The gateway — all kubectl commands and components communicate through it. **etcd**: Distributed key-value store holding all cluster state. **Scheduler**: Assigns new Pods to Nodes based on resources and constraints. **Controller Manager**: Runs controllers that reconcile actual state with desired state (ReplicaSet, Deployment, etc.). **Cloud Controller Manager**: Integrates with cloud providers (AWS, GCP, Azure).',
    example:`# Control plane runs on master nodes:
kube-apiserver      # REST API endpoint
etcd                # cluster state database
kube-scheduler      # pod placement
kube-controller-manager  # reconciliation loops
cloud-controller-manager # cloud integrations

# Worker node components:
kubelet             # runs pods on node
kube-proxy          # network rules
container-runtime   # containerd/CRI-O`,
    interviewTip:'Draw the architecture. "kubectl apply → API Server → etcd → Controller Manager detects change → Scheduler assigns pod → kubelet on worker node starts container." Know all 5 control plane components.'},

  {id:'k8s-003',topic:'kubernetes',category:'Pods',difficulty:1,isInterview:true,
    q:'What is a Pod in Kubernetes?',
    a:'The smallest deployable unit. One or more containers that share network namespace and storage volumes.',
    explanation:'A Pod wraps one or more containers that work together as a unit. Containers in a Pod share: same IP address (communicate via localhost), same network namespace, same storage volumes. They are always co-located and co-scheduled. Most Pods run a single container; multi-container patterns (sidecar, ambassador, adapter) are used when containers are tightly coupled.',
    example:`# Single container pod:
kubectl run web --image=nginx --port=80

# Pod manifest (pod.yaml):
apiVersion: v1
kind: Pod
metadata:
  name: web
spec:
  containers:
  - name: nginx
    image: nginx:1.25
    ports:
    - containerPort: 80`,
    interviewTip:'Pods are ephemeral — they can be killed and replaced at any time. Never rely on a Pod\'s IP address. Use Services for stable addressing. Multi-container Pod patterns are a common follow-up question.'},

  {id:'k8s-004',topic:'kubernetes',category:'Workloads',difficulty:2,isInterview:true,
    q:'What is the difference between a Pod, ReplicaSet, and Deployment?',
    a:'Pod: single instance. ReplicaSet: maintains N identical pod replicas. Deployment: manages ReplicaSets for rolling updates/rollbacks.',
    explanation:'**Pod**: lowest level, you usually don\'t create pods directly. **ReplicaSet**: ensures a desired number of pod replicas are running — replaces dead pods. **Deployment**: manages ReplicaSets — when you update an image, it creates a new ReplicaSet and gradually migrates pods (rolling update). Deployment is what you almost always use for stateless apps.',
    example:`# Deployment manages the full lifecycle:
kubectl create deployment web --image=nginx --replicas=3

# Update triggers rolling update (new ReplicaSet):
kubectl set image deployment/web nginx=nginx:1.26

# Rollback:
kubectl rollout undo deployment/web

# History:
kubectl rollout history deployment/web`,
    interviewTip:'You never create ReplicaSets directly — Deployments create and manage them. "How does a rolling update work?" — New RS created, pods added one by one, old RS scaled down.'},

  {id:'k8s-005',topic:'kubernetes',category:'Services',difficulty:2,isInterview:true,
    q:'What are the types of Kubernetes Services?',
    a:'ClusterIP (internal), NodePort (node IP:port), LoadBalancer (cloud LB), ExternalName (DNS alias)',
    explanation:'**ClusterIP** (default): stable internal IP, only reachable inside cluster. **NodePort**: exposes service on each node\'s IP at a static port (30000-32767). **LoadBalancer**: provisions a cloud load balancer (AWS ALB/ELB, GCP LB) — external access. **ExternalName**: maps service to an external DNS name. In production: ClusterIP for internal services, LoadBalancer or Ingress for external.',
    example:`# ClusterIP (internal):
kubectl expose deployment web --port=80 --type=ClusterIP

# LoadBalancer (external, cloud):
kubectl expose deployment web --port=80 --type=LoadBalancer

# Service YAML:
apiVersion: v1
kind: Service
metadata: {name: web}
spec:
  selector: {app: web}   # selects pods with this label
  ports: [{port: 80, targetPort: 8080}]
  type: ClusterIP`,
    interviewTip:'Services use **label selectors** to find pods — any pod with matching labels gets traffic. Headless services (clusterIP: None) for StatefulSets. Ingress is usually preferred over LoadBalancer for HTTP.'},

  {id:'k8s-006',topic:'kubernetes',category:'Networking',difficulty:3,isInterview:true,
    q:'What is a Kubernetes Ingress and why use it instead of LoadBalancer?',
    a:'Ingress: HTTP/HTTPS routing rules. One load balancer for many services (host/path based). LoadBalancer creates one LB per service (expensive).',
    explanation:'An Ingress is an API object defining HTTP/HTTPS routing rules. An **Ingress Controller** (nginx, Traefik, ALB) implements them. You define: route `/api/*` to backend service, `app.example.com` to frontend service. One cloud LB for many services vs LoadBalancer type (one LB per service = costly). Ingress also handles TLS termination, rate limiting, auth.',
    example:`apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: app-ingress
  annotations:
    nginx.ingress.kubernetes.io/rewrite-target: /
spec:
  rules:
  - host: app.example.com
    http:
      paths:
      - path: /api
        pathType: Prefix
        backend:
          service: {name: api, port: {number: 80}}
      - path: /
        pathType: Prefix
        backend:
          service: {name: frontend, port: {number: 80}}`,
    interviewTip:'Know: Ingress vs Ingress Controller (Ingress is the config, Controller is the implementation). TLS termination at Ingress. cert-manager for automatic Let\'s Encrypt certificates.'},

  {id:'k8s-007',topic:'kubernetes',category:'Config',difficulty:2,isInterview:true,
    q:'What is the difference between a ConfigMap and a Secret?',
    a:'ConfigMap: non-sensitive config (key-value). Secret: sensitive data (base64 encoded, with RBAC/encryption controls).',
    explanation:'**ConfigMap**: stores configuration data as key-value pairs or files. Injected as env vars or mounted as files. Not encrypted. **Secret**: same structure but intended for passwords, tokens, certificates. Base64 encoded (NOT encrypted by default — enable `EncryptionConfiguration` in etcd). Secrets have stricter RBAC and are not written to disk by default. Use external secret managers (Vault, AWS Secrets Manager) with the Secrets Store CSI driver in production.',
    example:`# ConfigMap:
kubectl create configmap app-config --from-literal=PORT=3000
kubectl create configmap nginx-conf --from-file=nginx.conf

# Secret:
kubectl create secret generic db-creds \\
  --from-literal=username=admin \\
  --from-literal=password=s3cret

# Use in Pod:
env:
- name: DB_PASSWORD
  valueFrom:
    secretKeyRef:
      name: db-creds
      key: password`,
    interviewTip:'Mention: Secrets are base64, not encrypted. Enable encryption at rest in etcd. Use sealed-secrets or external-secrets operator for GitOps. Never commit Secrets to Git.'},

  {id:'k8s-008',topic:'kubernetes',category:'Storage',difficulty:3,isInterview:true,
    q:'What is a PersistentVolume (PV) and PersistentVolumeClaim (PVC)?',
    a:'PV: cluster-level storage resource. PVC: namespace-level storage request. StorageClass enables dynamic provisioning.',
    explanation:'**PV**: a piece of storage provisioned by an admin or dynamically (AWS EBS, GCP PD, NFS). Has lifecycle independent of pods. **PVC**: a pod\'s request for storage (size, access mode). Kubernetes binds a PVC to a matching PV. **StorageClass**: defines the provisioner and parameters — enables dynamic PV creation when a PVC is made. **Access modes**: ReadWriteOnce (RWO), ReadOnlyMany (ROX), ReadWriteMany (RWX).',
    example:`# StorageClass (dynamic provisioning):
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata: {name: fast}
provisioner: ebs.csi.aws.com
parameters: {type: gp3}

# PVC:
apiVersion: v1
kind: PersistentVolumeClaim
metadata: {name: db-pvc}
spec:
  storageClassName: fast
  accessModes: [ReadWriteOnce]
  resources:
    requests: {storage: 20Gi}`,
    interviewTip:'StatefulSets + PVCs = databases in Kubernetes. Access modes matter: most cloud block storage is RWO (one node). For shared storage across pods, you need RWX (EFS, NFS).'},

  {id:'k8s-009',topic:'kubernetes',category:'Workloads',difficulty:3,isInterview:true,
    q:'What is a StatefulSet and when do you use it?',
    a:'Manages stateful apps (databases). Provides: stable pod names, ordered deployment, stable persistent storage per pod.',
    explanation:'Deployments are for stateless apps — pods are interchangeable. **StatefulSet** is for stateful apps (databases, message queues) that need: **stable network identity** (pod-0, pod-1, not random names), **ordered startup/shutdown** (pod-0 before pod-1), **persistent storage bound to each pod** (pod-0 always gets the same PVC). Use cases: MySQL, PostgreSQL, Kafka, Elasticsearch, Zookeeper.',
    example:`apiVersion: apps/v1
kind: StatefulSet
metadata: {name: postgres}
spec:
  serviceName: postgres
  replicas: 3
  selector:
    matchLabels: {app: postgres}
  template:
    spec:
      containers:
      - name: postgres
        image: postgres:15
        volumeMounts:
        - name: data
          mountPath: /var/lib/postgresql/data
  volumeClaimTemplates:         # ← one PVC per pod
  - metadata: {name: data}
    spec:
      accessModes: [ReadWriteOnce]
      resources:
        requests: {storage: 10Gi}`,
    interviewTip:'Key differences from Deployment: stable hostname (postgres-0.postgres), volumeClaimTemplates (each pod gets own PVC), ordinal index. Headless service required for stable DNS.'},

  {id:'k8s-010',topic:'kubernetes',category:'Workloads',difficulty:2,isInterview:false,
    q:'What is a DaemonSet?',
    a:'Ensures one Pod runs on every (or selected) node. Used for: log collectors, monitoring agents, network plugins.',
    explanation:'A DaemonSet automatically adds a pod to every node that matches its selector — including new nodes as they join. When a node is removed, the pod is garbage collected. DaemonSets bypass the scheduler for node assignment. Use cases: Fluentd/Filebeat (log collection), Node Exporter (metrics), Calico/Flannel (networking), kube-proxy itself is a DaemonSet.',
    example:`apiVersion: apps/v1
kind: DaemonSet
metadata: {name: node-exporter}
spec:
  selector:
    matchLabels: {app: node-exporter}
  template:
    spec:
      containers:
      - name: node-exporter
        image: prom/node-exporter
        ports: [{containerPort: 9100}]

# Check it's on every node:
kubectl get pods -o wide -n monitoring`},

  {id:'k8s-011',topic:'kubernetes',category:'Scaling',difficulty:3,isInterview:true,
    q:'What is a Horizontal Pod Autoscaler (HPA)?',
    a:'Automatically scales pod replicas based on CPU, memory, or custom metrics.',
    explanation:'HPA watches a Deployment/ReplicaSet and queries the Metrics Server for CPU/memory usage. If usage exceeds the target threshold, it increases replicas. If below, it scales down (with a cooldown period). Can scale on custom metrics (Kafka lag, request queue depth) via Prometheus Adapter. **Requires Metrics Server** to be installed.',
    example:`# Simple CPU-based HPA:
kubectl autoscale deployment web \\
  --cpu-percent=70 --min=2 --max=10

# Or YAML:
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: web
  minReplicas: 2
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70`,
    interviewTip:'HPA scales horizontally (more pods). VPA (Vertical Pod Autoscaler) scales vertically (more CPU/memory per pod). KEDA (Kubernetes Event-Driven Autoscaler) scales to zero and on custom event sources.'},

  {id:'k8s-012',topic:'kubernetes',category:'Security',difficulty:3,isInterview:true,
    q:'What is RBAC in Kubernetes?',
    a:'Role-Based Access Control. Controls who can do what. Roles + RoleBindings (namespace). ClusterRoles + ClusterRoleBindings (cluster-wide).',
    explanation:'RBAC objects: **Role**: namespace-scoped permissions (verbs: get, list, create, delete on resources: pods, deployments). **ClusterRole**: cluster-scoped or reusable across namespaces. **RoleBinding**: binds a Role to subjects (user, group, ServiceAccount). **ClusterRoleBinding**: cluster-wide binding. Principle of least privilege: give only permissions needed.',
    example:`# Create a read-only role:
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata: {namespace: production, name: pod-reader}
rules:
- apiGroups: [""]
  resources: ["pods", "pods/log"]
  verbs: ["get", "list", "watch"]
---
kind: RoleBinding
apiVersion: rbac.authorization.k8s.io/v1
metadata: {name: read-pods, namespace: production}
subjects:
- kind: User
  name: alice
roleRef:
  kind: Role
  name: pod-reader`,
    interviewTip:'Common follow-up: "What is a ServiceAccount?" A ServiceAccount is an identity for processes running in Pods to authenticate to the API server. Default SA has limited permissions.'},

  {id:'k8s-013',topic:'kubernetes',category:'Probes',difficulty:2,isInterview:true,
    q:'What are liveness, readiness, and startup probes?',
    a:'Liveness: is app alive (restart if dead). Readiness: is app ready for traffic (remove from LB if not). Startup: for slow-starting apps.',
    explanation:'**Liveness probe**: if it fails, kubelet kills and restarts the container. Use for deadlock detection. **Readiness probe**: if it fails, pod is removed from Service endpoints — no traffic sent. Does NOT restart the pod. Use for: startup dependencies, database migrations, cache warming. **Startup probe**: disables liveness/readiness until it succeeds. Prevents premature restarts for slow-starting legacy apps.',
    example:`containers:
- name: app
  livenessProbe:
    httpGet: {path: /healthz, port: 8080}
    initialDelaySeconds: 30
    periodSeconds: 10
    failureThreshold: 3

  readinessProbe:
    httpGet: {path: /ready, port: 8080}
    initialDelaySeconds: 5
    periodSeconds: 5

  startupProbe:
    httpGet: {path: /healthz, port: 8080}
    failureThreshold: 30
    periodSeconds: 10   # 5 min for slow start`,
    interviewTip:'Critical interview topic. Readiness ≠ Liveness. Wrong probe can cause: traffic to unready pods (missing readiness), or pods restarted unnecessarily (wrong liveness). Always set initialDelaySeconds.'},

  {id:'k8s-014',topic:'kubernetes',category:'Resources',difficulty:2,isInterview:true,
    q:'What is the difference between resource requests and limits?',
    a:'Requests: minimum guaranteed resources (used for scheduling). Limits: maximum allowed (enforced at runtime).',
    explanation:'**Requests**: what the scheduler uses to find a node with enough capacity. Pod is guaranteed this much. **Limits**: hard ceiling. CPU limit: throttled. Memory limit: container is OOM-killed. QoS classes: **Guaranteed** (requests=limits), **Burstable** (requests < limits), **BestEffort** (no requests/limits set). Always set both for production pods.',
    example:`containers:
- name: app
  resources:
    requests:
      cpu: "100m"      # 100 millicores = 0.1 CPU
      memory: "128Mi"  # minimum guaranteed
    limits:
      cpu: "500m"      # throttled above 0.5 CPU
      memory: "512Mi"  # OOM-killed above 512MB

# QoS Class:
Guaranteed: requests == limits
Burstable:  requests < limits
BestEffort: no resources set (evicted first)`,
    interviewTip:'"1000m" = 1 CPU core. Memory: Mi (mebibytes), Gi. Guaranteed QoS is never evicted under normal conditions. BestEffort is first to be evicted when node is under pressure.'},

  {id:'k8s-015',topic:'kubernetes',category:'Namespaces',difficulty:2,isInterview:false,
    q:'What are Kubernetes namespaces and when do you use them?',
    a:'Virtual clusters within a physical cluster. Provide scope for resource names, RBAC, and resource quotas.',
    explanation:'Namespaces partition cluster resources. Default namespaces: `default`, `kube-system` (system components), `kube-public`, `kube-node-lease`. Use namespaces for: environment separation (dev/staging/prod in same cluster), team separation, applying different resource quotas and RBAC. Cluster-level resources (Nodes, PersistentVolumes, StorageClasses) are not namespaced.',
    example:`kubectl get namespaces
kubectl create namespace production
kubectl get pods -n production
kubectl get pods --all-namespaces       # or -A

# ResourceQuota per namespace:
apiVersion: v1
kind: ResourceQuota
metadata: {name: dev-quota, namespace: dev}
spec:
  hard:
    requests.cpu: "4"
    requests.memory: 4Gi
    pods: "20"`},

  {id:'k8s-016',topic:'kubernetes',category:'Rollouts',difficulty:3,isInterview:true,
    q:'How do you perform a rolling update and rollback in Kubernetes?',
    a:`kubectl set image deployment/web nginx=nginx:1.26
kubectl rollout status deployment/web
kubectl rollout undo deployment/web`,
    explanation:'Deployments support rolling updates configured by `strategy.rollingUpdate.maxUnavailable` and `maxSurge`. During update: new ReplicaSet is created, pods gradually migrated. `kubectl rollout status` watches progress. `kubectl rollout history` shows revisions. `kubectl rollout undo` rolls back to previous ReplicaSet. `--to-revision=2` rolls to specific version.',
    example:`# Update image:
kubectl set image deployment/web nginx=nginx:1.26 --record

# Watch progress:
kubectl rollout status deployment/web

# View history:
kubectl rollout history deployment/web

# Rollback:
kubectl rollout undo deployment/web
kubectl rollout undo deployment/web --to-revision=2

# Deployment strategy:
strategy:
  type: RollingUpdate
  rollingUpdate:
    maxUnavailable: 0
    maxSurge: 1`,
    interviewTip:'`maxUnavailable: 0` ensures zero downtime. `maxSurge: 1` allows one extra pod during update. Combine with readiness probes — if new pod isn\'t ready, rollout pauses automatically.'},

  {id:'k8s-017',topic:'kubernetes',category:'Networking',difficulty:3,isInterview:false,
    q:'What is a NetworkPolicy in Kubernetes?',
    a:'Firewall rules for pods. By default all pod-to-pod traffic is allowed. NetworkPolicy restricts based on labels, namespaces, ports.',
    explanation:'By default, Kubernetes allows all ingress/egress between pods. NetworkPolicies implement micro-segmentation. A NetworkPolicy selects pods by `podSelector` and defines allowed ingress/egress. If a pod has any NetworkPolicy selecting it, all traffic not explicitly allowed is denied. Requires a CNI plugin that supports NetworkPolicy (Calico, Cilium, Weave — NOT Flannel alone).',
    example:`apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: {name: db-policy}
spec:
  podSelector:
    matchLabels: {app: postgres}
  ingress:
  - from:
    - podSelector:
        matchLabels: {app: backend}   # only backend can reach DB
    ports:
    - port: 5432
  egress: []   # no outbound allowed`},

  {id:'k8s-018',topic:'kubernetes',category:'Helm',difficulty:3,isInterview:true,
    q:'What is Helm and what problem does it solve?',
    a:'Kubernetes package manager. Bundles K8s YAML into reusable "charts". Manages installs, upgrades, rollbacks.',
    explanation:'Managing many Kubernetes YAML files for a single application is complex. **Helm** packages them into a **chart** with **templating** (Go templates) for customisation via `values.yaml`. You can install, upgrade, and rollback entire applications in one command. **Helm Hub** has pre-built charts for common software (Postgres, Redis, Prometheus). Charts are versioned.',
    example:`# Install a chart:
helm install my-redis bitnami/redis
helm install my-app ./my-chart --values prod-values.yaml

# Upgrade:
helm upgrade my-app ./my-chart --set image.tag=v2.0

# Rollback:
helm rollback my-app 1

# List releases:
helm list

# Template rendering (debug):
helm template my-app ./my-chart`,
    interviewTip:'Know Helm 3 (no Tiller). Chart structure: Chart.yaml, values.yaml, templates/. Know `helm template` for rendering without installing, useful in CI/CD.'},

  {id:'k8s-019',topic:'kubernetes',category:'Security',difficulty:4,isInterview:true,
    q:'What is a Pod Security Standard (PSS) / Pod Security Admission?',
    a:'Three profiles (Privileged, Baseline, Restricted) enforced at namespace level. Replaced PodSecurityPolicy in K8s 1.25.',
    explanation:'Pod Security Admission (PSA) enforces security standards at namespace level using labels. **Privileged**: no restrictions. **Baseline**: prevents known privilege escalations (no hostPID, no privileged containers, no dangerous capabilities). **Restricted**: heavily restricted, requires non-root, drops all capabilities, requires seccompProfile. Enforcement modes: `enforce` (block), `audit` (log), `warn` (warn).',
    example:`# Apply Restricted profile to namespace:
kubectl label namespace production \\
  pod-security.kubernetes.io/enforce=restricted \\
  pod-security.kubernetes.io/warn=restricted

# Pod must comply:
securityContext:
  runAsNonRoot: true
  runAsUser: 1000
  seccompProfile: {type: RuntimeDefault}
  allowPrivilegeEscalation: false
  capabilities: {drop: ["ALL"]}`,
    interviewTip:'PodSecurityPolicy was deprecated in K8s 1.21 and removed in 1.25. Know PSA as the replacement. Also mention: OPA/Gatekeeper and Kyverno as policy engines for more complex rules.'},

  {id:'k8s-020',topic:'kubernetes',category:'GitOps',difficulty:4,isInterview:true,
    q:'What is GitOps and how do ArgoCD or Flux implement it for Kubernetes?',
    a:'GitOps: Git is the single source of truth for cluster state. ArgoCD/Flux continuously sync cluster to match Git.',
    explanation:'**GitOps** principles: declarative configuration in Git, automated syncing, Git as the source of truth. **ArgoCD** watches a Git repo and syncs Kubernetes resources to match. Drift detection: if someone manually changes the cluster, ArgoCD shows it as "OutOfSync" and can auto-remediate. Enables: audit trail via Git history, easy rollback via `git revert`, pull-based (more secure than push-based CI).',
    example:`# ArgoCD Application:
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata: {name: my-app}
spec:
  project: default
  source:
    repoURL: https://github.com/org/k8s-config
    targetRevision: main
    path: apps/my-app
  destination:
    server: https://kubernetes.default.svc
    namespace: production
  syncPolicy:
    automated:
      prune: true
      selfHeal: true`,
    interviewTip:'GitOps is the modern CI/CD approach for Kubernetes. Key benefits: no `kubectl` credentials in CI, pull-based (more secure), Git history = cluster history. ArgoCD vs Flux: ArgoCD has UI, Flux is more lightweight.'},
];

// ── K8S CHEATSHEET ──────────────────────────────────────
const K8S_CHEAT = [
  { title:'Core Commands', color:'#326ce5', items:[
    {cmd:'kubectl get pods -A',                      desc:'All pods all namespaces'},
    {cmd:'kubectl get all -n <ns>',                  desc:'All resources in namespace'},
    {cmd:'kubectl describe pod <name>',              desc:'Detailed pod info + events'},
    {cmd:'kubectl logs <pod> -f',                    desc:'Follow pod logs'},
    {cmd:'kubectl exec -it <pod> -- sh',             desc:'Shell into pod'},
    {cmd:'kubectl apply -f manifest.yaml',           desc:'Apply manifest'},
    {cmd:'kubectl delete -f manifest.yaml',          desc:'Delete from manifest'},
  ]},
  { title:'Deployments', color:'#4d9fff', items:[
    {cmd:'kubectl create deployment web --image=nginx', desc:'Create deployment'},
    {cmd:'kubectl scale deployment web --replicas=3',   desc:'Scale replicas'},
    {cmd:'kubectl set image deployment/web nginx=nginx:1.26', desc:'Update image'},
    {cmd:'kubectl rollout status deployment/web',    desc:'Watch rollout progress'},
    {cmd:'kubectl rollout undo deployment/web',      desc:'Rollback deployment'},
    {cmd:'kubectl rollout history deployment/web',   desc:'Rollout history'},
  ]},
  { title:'Services & Networking', color:'#4ecdc4', items:[
    {cmd:'kubectl expose deployment web --port=80',  desc:'Create ClusterIP service'},
    {cmd:'kubectl port-forward pod/web-xxx 8080:80', desc:'Local port forward'},
    {cmd:'kubectl get svc / ingress',                desc:'List services / ingresses'},
  ]},
  { title:'Config & Secrets', color:'#ffd43b', items:[
    {cmd:'kubectl create configmap name --from-literal=K=V', desc:'Create configmap'},
    {cmd:'kubectl create secret generic name --from-literal=K=V', desc:'Create secret'},
    {cmd:'kubectl get configmaps / secrets',         desc:'List configs / secrets'},
    {cmd:'kubectl edit configmap name',              desc:'Edit configmap in-place'},
  ]},
  { title:'Troubleshooting', color:'#ff8c42', items:[
    {cmd:'kubectl describe node <name>',             desc:'Node events + capacity'},
    {cmd:'kubectl top pods / nodes',                 desc:'Resource usage (needs metrics-server)'},
    {cmd:'kubectl get events --sort-by=.lastTimestamp', desc:'Recent cluster events'},
    {cmd:'kubectl debug pod/<name> --image=busybox', desc:'Ephemeral debug container'},
    {cmd:'kubectl get pod -o yaml',                  desc:'Full pod spec as YAML'},
  ]},
  { title:'Namespace & RBAC', color:'#b066ff', items:[
    {cmd:'kubectl config set-context --current --namespace=prod', desc:'Switch default namespace'},
    {cmd:'kubectl get rolebindings -n <ns>',         desc:'List role bindings'},
    {cmd:'kubectl auth can-i get pods',              desc:'Check my permissions'},
    {cmd:'kubectl auth can-i --list',                desc:'List all my permissions'},
  ]},
];

// Export to window scope for dynamic script loading
window.K8S_CARDS = K8S_CARDS;
window.K8S_CHEAT = K8S_CHEAT;
