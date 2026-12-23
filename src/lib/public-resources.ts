export type PublicResource = {
  slug: string;
  published: string;
  title: string;
  /** Title tag and meta description, when search words differ from the heading. */
  searchTitle?: string;
  searchDescription?: string;
  summary: string;
  audience: string;
  outcome: string;
  checklist: readonly string[];
  limits?: string;
  links?: readonly { label: string; href: string; note: string }[];
  promptTitle: string;
  prompt: string;
};

export const publicResources: readonly PublicResource[] = [
  {
    slug: "public-exposure-review",
    published: "2026-10-06",
    title: "Public exposure review",
    summary: "A checklist for Terraform, security groups, and buckets that are reachable from the internet.",
    audience: "You are about to merge a network or storage change and want a second pass before it ships.",
    outcome: "A short list of resources that accept traffic you did not mean to publish, each with the line that opens it.",
    checklist: [
      "A security group, firewall, or network ACL allows 0.0.0.0/0 or ::/0.",
      "A management port (22, 3389, 3306, 5432, 6379, 9200, 27017) is reachable from the internet.",
      "A bucket, blob container, or object ACL grants public read or public write.",
      "A database sets publicly_accessible, or a data store has a public IP.",
      "A load balancer or ingress has no source restriction on a private app.",
      "A comment says the opening is temporary, and the rule is still in the file.",
    ],
    promptTitle: "Public exposure review",
    prompt: `Review the infrastructure I paste for public exposure.

Use only the files I give you. If a security group, bucket policy, or database setting is missing, ask for it before you name a finding.

For each finding:
- Quote the resource and the line.
- Say which port, principal, or ACL is open, and from where.
- Say what breaks if that path is closed.
- Give one change and how to check it after apply.

Skip style nits. Skip anything you cannot point at in the text.`,
  },
  {
    slug: "wildcard-iam-review",
    published: "2026-10-06",
    title: "Wildcard IAM review",
    summary: "A checklist for IAM, resource policies, and roles that grant more than the job needs.",
    audience: "You are reading a policy change and want to see which statement is wider than the task.",
    outcome: "The statements that use a wildcard action, resource, or principal, with a narrower replacement when the file shows the real API calls.",
    checklist: [
      "An action is * or a whole service, such as s3:* or iam:*.",
      "The resource is * when the file already names the bucket, queue, or table.",
      "A principal is * on a policy that is not meant to be public.",
      "iam:PassRole or a role assumption is paired with a wildcard action.",
      "A condition is commented out, so the statement is wider than the note beside it.",
      "The same permission shows up in a managed policy and again inline.",
    ],
    promptTitle: "Wildcard IAM review",
    prompt: `Review the IAM or resource policy I paste for wildcard access.

Use only the policy text I give you. If the calling code or the list of real API actions is missing, ask for it before you propose a narrower action list.

For each finding:
- Quote the statement.
- Say whether the wildcard is the action, the resource, or the principal.
- Say what that statement can reach beyond the task described in the file.
- Propose a narrower statement only when the file shows the specific actions or ARNs. Otherwise say what you still need.

Do not invent account IDs or resource names.`,
  },
  {
    slug: "container-privilege-review",
    published: "2026-10-06",
    title: "Container privilege review",
    summary: "A checklist for pods, Compose files, and Dockerfiles that run with more privilege than the process needs.",
    audience: "You are looking at a container spec before it lands on a shared cluster or a laptop that mounts the host.",
    outcome: "The containers that run as root, mount the Docker socket, or turn on host access, with the line that does it.",
    checklist: [
      "privileged is true, or the container adds SYS_ADMIN, NET_ADMIN, or SYS_PTRACE.",
      "The Docker socket or another host runtime socket is mounted in.",
      "The process runs as root, or the image never sets USER.",
      "hostNetwork, hostPID, or hostIPC is set.",
      "No memory limit is set on a container that can be driven by outside input.",
      "A volume mounts a host path that includes credentials, the Docker config, or /.",
    ],
    promptTitle: "Container privilege review",
    prompt: `Review the container spec I paste for extra privilege.

Use only the Dockerfile, Compose file, or Kubernetes manifest I give you. If the runtime flags live in another file, ask for that file before you call the container safe.

For each finding:
- Quote the container name and the line.
- Say what the setting lets the process do on the host or the cluster.
- Give one change, such as dropping the capability, setting a user, or removing the mount.
- Say how to confirm the new spec still starts.

Skip formatting. Skip findings you cannot point at in the text.`,
  },
  {
    slug: "dependency-cve-scan",
    published: "2026-11-04",
    title: "Dependency CVE scan",
    searchTitle: "Dependency vulnerability scan checklist",
    searchDescription: "Scan npm, pnpm, yarn, Composer, pip, or Go lockfiles for known vulnerabilities with one free command, then fix the CVEs that have a patched version.",
    summary: "A checklist and prompt for finding known vulnerabilities (CVEs) in the exact package versions your lockfiles pin.",
    audience: "You ship an app with npm, pnpm, yarn, Composer, pip, or Go dependencies and want to know which pinned versions have a published advisory.",
    outcome: "Each vulnerable package with its CVE, severity, and the fixed version, plus a daily check that catches advisories published after you merge.",
    checklist: [
      "A lockfile (package-lock.json, pnpm-lock.yaml, yarn.lock, composer.lock, requirements.txt with == pins, or go.sum) is committed.",
      "Run npx -y @skaleagents/swarm scan --cves --fail-on high on the lockfile, or paste it into the scan_dependencies tool.",
      "Only package names and versions go to api.osv.dev. Your source and the lockfile text are not sent.",
      "A critical or high CVE has a fixed version you can reach inside your current major version.",
      "A scheduled GitHub workflow re-runs the scan daily, because a pull request check cannot see an advisory published later.",
      "A CVE you accept is recorded in .skaleagents-baseline.json with a reason in the pull request, not ignored in the log.",
    ],
    promptTitle: "Dependency CVE scan",
    prompt: `Check my dependencies for known CVEs with the SkaleAgents tools.

Use only the lockfile I give you. If the lockfile is not in the chat, ask for it. Do not guess versions from package.json.

1. Call scan_dependencies with the lockfile text and its file name. If the tool is not connected, run: npx -y @skaleagents/swarm scan --cves --fail-on high <lockfile>
2. Report each vulnerable package once: package and version, the CVE, severity, and the fixed versions.
3. For each critical or high finding, name the smallest upgrade that stays in my current major version, and say what else in the lockfile that upgrade pulls in.
4. Say plainly if the lookup failed. A failed lookup is not a clean result.

Skip medium and low findings unless I ask. Skip packages the tool did not check.`,
  },
  {
    slug: "single-replica-review",
    published: "2026-12-03",
    title: "Single replica review",
    summary: "A checklist for finding the deploy settings that turn one failed replica into a full outage.",
    audience: "You are about to deploy a service and want to know what happens when the one replica serving traffic goes down.",
    outcome: "A short list of single points of failure in the manifest, each with the field that causes it and the change that removes it.",
    checklist: [
      "A workload sets replicas to 1, or leaves replicas unset, with no autoscaler that raises it.",
      "A serving container has no readiness probe, so traffic reaches a process that cannot answer yet.",
      "A long-running container has no liveness probe, so a hung process is never restarted.",
      "The deploy strategy is Recreate, or a rolling update allows every pod to be unavailable at once.",
      "Sessions, uploads, or queue state live on the instance's local disk and vanish with it.",
      "Replicas sit in one zone or on one node, so they fail together.",
      "The database or cache behind the service is a single node with no failover.",
    ],
    promptTitle: "Single replica review",
    prompt: `Review the deploy files I paste for single points of failure.

Use only the manifests and infrastructure files I give you. If the autoscaler, the database definition, or the ingress lives in another file, ask for it before you call the service redundant.

For each finding:
- Quote the resource and the field.
- Say what fails when that one component goes down.
- Give one change as a diff, and how to confirm it after apply.

Order findings by what takes the service down first. Skip anything you cannot point at in the text.

If the SkaleAgents MCP server is connected, call scan_iac on the files first. If it is not, run: npx -y @skaleagents/swarm scan <path>`,
  },
  {
    slug: "kubernetes-single-point-of-failure-review",
    published: "2026-12-10",
    title: "Kubernetes single point of failure review",
    summary: "A checklist and prompt for an AI review of a Kubernetes deployment config: one replica, no disruption budget, no spread, no readiness probe, one database or load balancer.",
    audience: "You are about to deploy to Kubernetes and want an AI tool to read the manifests for anything that takes the service down when one pod, node, or zone fails.",
    outcome: "Findings ordered by what fails first, each with the field, the failure it predicts, and the change as a diff, plus a plain list of what the files could not show.",
    checklist: [
      "A Deployment or StatefulSet sets replicas to 1, or leaves replicas unset, with no HorizontalPodAutoscaler that targets it.",
      "No PodDisruptionBudget matches the pods, so a node drain can evict every replica at once.",
      "No podAntiAffinity and no topologySpreadConstraints, so all replicas can land on one node or one zone.",
      "A serving container has no readiness probe, so traffic reaches a pod that cannot answer yet. A long-running container has no liveness probe.",
      "The rolling update lets maxUnavailable equal the replica count, or the strategy is Recreate.",
      "One Ingress, Service of type LoadBalancer, or ingress controller pod fronts everything, and the load balancer health check does not match a real endpoint.",
      "The database, cache, or queue behind the service is one pod or one node, or its volume is tied to one node, with no failover.",
      "Sessions or uploads sit on emptyDir or the container's local disk and vanish when the pod restarts.",
    ],
    limits: "The review reads the manifests, Helm output, and Terraform you paste or point the scanner at. It does not read the live cluster. It cannot see replica counts an autoscaler sets at runtime, how many nodes or zones you really have, or whether a managed database fails over. The SkaleAgents scanner checks three of the items above by rule: a single replica with no autoscaler (K8S011), a missing readiness probe (K8S009), and a missing liveness probe (K8S010). The assistant reads the rest from the text you paste, so treat those findings as a reading of the files, not a scan result. A clean answer means the files show no single point of failure. It does not prove the service survives one. Test that with a node drain or a failover drill.",
    links: [
      { label: "Probe and limit reviewer", href: "/bot-directory/01a1118c-8e3e-73ae-bd39-9fee3949f337", note: "A published reviewer for probes and resource limits that you can run in your own assistant." },
      { label: "Kubernetes manifest reviewer", href: "/bot-directory/01a1118c-8e38-7017-b05b-2b142a2c04c0", note: "A published reviewer for the rest of a Kubernetes manifest." },
      { label: "MCP config", href: "/mcp-config", note: "Connect the SkaleAgents MCP server so the assistant can call scan_iac and review_architecture." },
    ],
    promptTitle: "Kubernetes single point of failure review",
    prompt: `Review the Kubernetes deployment config I paste for single points of failure.

Use only the manifests, Helm output, and Terraform I give you. If the HorizontalPodAutoscaler, PodDisruptionBudget, Ingress, or database definition is in another file, ask for it before you call the service redundant.

Check each workload for:
- replicas, and whether an autoscaler targets it
- a PodDisruptionBudget that matches its pods
- podAntiAffinity or topologySpreadConstraints
- readiness and liveness probes
- rollingUpdate maxUnavailable, or a Recreate strategy
- one load balancer or ingress controller in front of everything
- a database, cache, or queue that is one pod or one node
- state on emptyDir or local disk

For each finding:
- Quote the resource and the field.
- Say what fails when that one pod, node, or zone goes down.
- Give one change as a diff, and how to confirm it after apply.

Order findings by what takes the service down first. End with a list headed "Not shown in these files" that names what you could not check, such as live replica counts, node and zone layout, and managed database failover. Do not call the service safe.

If the SkaleAgents MCP server is connected, call scan_iac on the manifests first and report its rule ids. If it is not, run: npx -y @skaleagents/swarm scan <path>`,
  },
  {
    slug: "kubernetes-spof-linter-or-ai-review",
    published: "2026-12-10",
    title: "Kubernetes SPOF check: linter or AI review",
    summary: "What kube-score, Polaris and KubeLinter already check for single points of failure in Kubernetes manifests, and what an AI review adds on top of them.",
    audience: "You searched for a tool that finds single points of failure in a Kubernetes deployment config, and you want to know whether to run a linter, an AI review, or both.",
    outcome: "A split between what a linter should gate in CI and what an assistant should read across files, plus a prompt that reviews your manifests and your linter output together.",
    checklist: [
      "Run a Kubernetes linter in CI on every manifest. kube-score, Polaris and KubeLinter each flag a Deployment with too few replicas, a missing PodDisruptionBudget, and missing readiness and liveness probes.",
      "Spread is covered too: kube-score and KubeLinter check podAntiAffinity, and kube-score and Polaris check topology spread constraints.",
      "Pick the replica threshold on purpose. kube-score wants at least 2 replicas by default, Polaris fails a Deployment with only one, and KubeLinter's minimum-three-replicas wants 3.",
      "Treat the linter as the gate. Fixed rules give the same answer on every run, which an assistant does not.",
      "Use an AI review for what spans files and objects: a single-node database or cache, one load balancer, state on local disk, and whether a finding matters for this service.",
      "Paste the linter output into the review and ask for only what the linter did not check, so the two do not repeat each other.",
      "Re-run both after the fix, and keep an accepted finding in a baseline with a reason instead of ignoring it in the log.",
    ],
    limits: "Coverage is read from each project's own check list on 10 December 2026: the kube-score check list, the Polaris reliability checks, and the KubeLinter checks. Check lists change, so confirm the rule names in the project docs. Kubescape's control library has readiness and liveness probe controls (C-0018 and C-0056), and its control names show none for replica count, PodDisruptionBudget, or spread, so confirm in its docs before you rely on it for those. Other scanners are not compared here. The SkaleAgents scanner checks three of these items by rule: a single replica with no autoscaler (K8S011), a missing readiness probe (K8S009), and a missing liveness probe (K8S010). That is fewer rules than any of the three linters. What SkaleAgents adds is the review prompt, which you run in your own assistant on Kubernetes and Terraform together, and an MCP tool that applies the same rules in your editor. The linters read Kubernetes objects. A single-node database defined in Terraform is outside what they read.",
    links: [
      { label: "kube-score check list", href: "https://github.com/zegl/kube-score/blob/master/README_CHECKS.md", note: "Replicas, PodDisruptionBudget, host anti-affinity, topology spread, probes, rolling update." },
      { label: "Polaris reliability checks", href: "https://github.com/FairwindsOps/polaris/blob/master/docs/checks/reliability.md", note: "Missing replicas, PodDisruptionBudget, topology spread, readiness and liveness probes." },
      { label: "Kubescape controls", href: "https://github.com/kubescape/regolibrary/tree/master/controls", note: "The control library, including the readiness and liveness probe controls." },
      { label: "KubeLinter checks", href: "https://github.com/stackrox/kube-linter/blob/main/docs/generated/checks.md", note: "Minimum replicas, anti-affinity, probes, PodDisruptionBudget settings." },
      { label: "Kubernetes single point of failure review", href: "/resources/kubernetes-single-point-of-failure-review", note: "The checklist and prompt this page builds on." },
    ],
    promptTitle: "Review manifests and linter output together",
    prompt: `Review the Kubernetes manifests I paste for single points of failure, alongside the linter output I paste.

Use only the manifests and the linter output I give you. If I did not paste linter output, say so and review the manifests alone.

1. List what the linter already reported, in one line each. Do not expand on those.
2. List single points of failure the linter did not report: a database, cache, or queue that is one pod or one node, one load balancer or ingress controller in front of everything, state on emptyDir or local disk, replicas that can share one node or zone, and a rolling update that can take every pod down.
3. For each item in step 2, quote the resource and the field, say what fails when that one component goes down, and give one change as a diff.
4. End with a list headed "Not shown in these files": live replica counts, node and zone layout, and managed database failover.

Do not call the service safe, and do not repeat a linter finding as if you found it.

If the SkaleAgents MCP server is connected, call scan_iac on the manifests first and report its rule ids. If it is not, run: npx -y @skaleagents/swarm scan <path>`,
  },
  {
    slug: "public-database-review",
    published: "2026-12-03",
    title: "Public database review",
    summary: "A checklist for finding every path that makes a database reachable from the internet in a deploy change.",
    audience: "You are about to push a Terraform or deploy change that touches a database, a security group, or a subnet.",
    outcome: "Every route from the internet to the database in the change, with the line that opens each one and the order to close them.",
    checklist: [
      "A database sets publicly_accessible to true, or enables public network access on its managed service.",
      "A security group rule opens a database port (3306, 5432, 6379, 9200, 27017) to 0.0.0.0/0 or ::/0.",
      "A database group accepts traffic from an application group that is itself open to the internet.",
      "The database sits in a subnet whose route table sends 0.0.0.0/0 to an internet gateway.",
      "A cache or search cluster has a public endpoint.",
      "A password or connection string is committed next to the exposure.",
      "Deletion protection, backups, and multi-zone failover are off on the same database.",
    ],
    promptTitle: "Public database review",
    prompt: `Review the infrastructure change I paste for anything that makes a database reachable from the internet.

Use only the files I give you. Read the database, security group, subnet, and route table together. If one of them is missing, ask for it before you name a finding.

For each path:
- Quote the resource and the line that opens it.
- Name the other resources the path depends on, such as the security group and the route.
- Say which fix closes the path, and which fixes are only needed if the first one is skipped.

Report the paths as one list, not one list per resource. Skip style notes.

If the SkaleAgents MCP server is connected, call scan_iac on the changed files first. If it is not, run: npx -y @skaleagents/swarm scan --changed`,
  },
  {
    slug: "pre-deploy-reliability-review",
    published: "2026-12-03",
    title: "Pre-deploy reliability review",
    summary: "A checklist that asks one question before a deploy: if any single component fails, does the service keep serving traffic?",
    audience: "You are about to ship a service and want a short review of the config in the change, not a general architecture talk.",
    outcome: "Findings ordered by what would take the service down first, each with the failure it predicts and the field to change.",
    checklist: [
      "More than one replica, spread across zones or nodes.",
      "Readiness and liveness probes on every serving container.",
      "The load balancer health check matches the real health endpoint.",
      "A rolling update with a bounded maxUnavailable, and a graceful shutdown so in-flight requests finish.",
      "The database has a standby or managed failover, and backups are on.",
      "Every outbound call has a timeout, so one slow dependency cannot exhaust the workers.",
      "Migrations are safe to run before or after the code, not only at one moment.",
      "A rollback path that does not depend on the component being rolled back.",
      "An alert on a user-visible symptom, not only on CPU.",
    ],
    promptTitle: "Pre-deploy reliability review",
    prompt: `Run a pre-deploy reliability review on the change I paste.

Ask one question of every component: if this fails, does the service keep serving traffic?

Use only the files I give you. If a deployment, service, ingress, or database definition is missing, ask for it before you rate that part.

For each finding:
- Name the component and quote the field.
- Say the failure it predicts, in one sentence.
- Give severity as critical, high, medium, or low, and the change as a diff.

Do not apply anything. Skip findings you cannot point at in the text.

If the SkaleAgents MCP server is connected, call scan_iac on the files and review_architecture for the design. If it is not, run: npx -y @skaleagents/swarm scan --changed`,
  },
  {
    slug: "repeatable-review-notes",
    published: "2026-12-03",
    title: "Repeatable review notes",
    summary: "A checklist for making infrastructure review notes the same on every run, so a recheck shows what is new, fixed, or unchanged.",
    audience: "Your assistant gives a different set of review notes for the same diff, and you cannot tell which ones to trust.",
    outcome: "A review setup where findings carry a rule id and a location, accepted findings sit in a baseline, and a recheck reports only the change.",
    checklist: [
      "The review scope is the diff plus the resources it touches, not whatever the assistant retrieved.",
      "Each finding has a rule id and a file location, not only a paragraph of prose.",
      "One severity scale is applied by rule, not by tone.",
      "Run npx -y @skaleagents/swarm scan --write-baseline .skaleagents-baseline.json once, and commit the file.",
      "Later runs of npx -y @skaleagents/swarm scan --changed --json report only findings that are not in the baseline.",
      "A finding you accept on purpose has a skaleagents-ignore comment with a reason on the line above it.",
      "You compare two runs field by field before you trust a new model or a new prompt.",
    ],
    promptTitle: "Repeatable review notes",
    prompt: `Review the diff I paste, and make the notes repeatable.

Use only the files I give you. Do not write commentary I did not ask for.

Return findings as a table with these columns: rule id, severity, file and line, resource, and one-sentence finding. Use one severity scale: critical, high, medium, low.

If I give you a previous run, add a Delta column with one of: new, fixed, unchanged. Match findings by rule id, file, and resource, not by wording.

If the SkaleAgents MCP server is connected, call scan_iac on the files and use its rule ids. If it is not, run: npx -y @skaleagents/swarm scan --changed --json`,
  },
  {
    slug: "open-ingress-rule-review",
    published: "2026-12-03",
    title: "Open ingress rule review",
    summary: "A checklist for catching a 0.0.0.0/0 ingress rule in a Terraform change before it merges.",
    audience: "An open ingress rule slipped through a deploy, and you want a check on the branch before the next merge.",
    outcome: "Each rule open to the world in the change, with the port it opens, what sits behind it, and the line it is on.",
    checklist: [
      "An ingress rule allows 0.0.0.0/0 or ::/0, and the diff shows the from and to port.",
      "The port is a management or data port (22, 3389, 3306, 5432, 6379, 9200, 27017), not 80 or 443 behind a load balancer.",
      "A security group accepts traffic from another group that is itself open.",
      "A private-looking rule is attached to a resource in a public subnet.",
      "A managed database, cache, or search cluster has a public access flag.",
      "The same change adds a wildcard IAM action, an unencrypted store, or a committed secret.",
      "Run npx -y @skaleagents/swarm scan --changed --fail-on high in CI, so the next one fails the build.",
    ],
    promptTitle: "Open ingress rule review",
    prompt: `Review the Terraform or CloudFormation change I paste for ingress rules open to the internet.

Use only the files I give you. If the resource a rule is attached to is missing, ask for it before you rate the finding.

For each rule:
- Quote the rule and the line.
- State the port range and what listens behind it.
- Say whether the rule is reachable, based on the subnet and route table in the files.
- Give one change, and how to confirm it after apply.

Then list anything else in the same change that usually travels with it: IAM wildcards, unencrypted storage, committed secrets.

If the SkaleAgents MCP server is connected, call scan_iac on the changed files. If it is not, run: npx -y @skaleagents/swarm scan --changed --fail-on high`,
  },
  {
    slug: "ai-workload-cost-latency-review",
    published: "2026-12-03",
    title: "AI workload cost and latency review",
    summary: "A checklist for the infrastructure and request settings behind a jump in token spend or latency on an AI feature.",
    audience: "Token usage or p95 latency on an AI feature jumped after a release, and you want to find which setting changed.",
    outcome: "A short list of the compute, capacity, and request settings that inflate cost or latency, each with the line to check.",
    checklist: [
      "A container behind the model call has no CPU or memory request, or no memory limit, so it competes with its neighbours.",
      "The workload runs one replica with no autoscaler, so a burst of calls queues.",
      "Compute is sized for a peak that utilization data does not show, or has never been compared with utilization.",
      "Read from the code you paste: the full conversation history is resent on every turn.",
      "Read from the code you paste: retrieved context has no cap and no relevance threshold.",
      "Read from the code you paste: retries have no cap, and the call has no timeout.",
      "Read from the code you paste: a large model handles a step a small one passes, and prompt caching is off where the provider offers it.",
      "Tokens per user action and p95 latency are measured separately for the provider and for your own code.",
    ],
    promptTitle: "AI workload cost and latency review",
    prompt: `Review the AI feature I paste for what could inflate token use or latency.

Use only the code and infrastructure files I give you. Keep two lists apart:
1. Infrastructure: resource requests and limits, replicas and autoscaling, compute sizing.
2. Request code: history handling, retrieved context size, retries and timeouts, model choice, caching.

For each finding:
- Quote the file and the line.
- Say which of cost or latency it affects, and why.
- Give one change and the number to watch after it ships.

If I did not paste the prompt-building code, say so in list 2 and ask for it. Do not guess token counts. Skip findings you cannot point at in the text.

If the SkaleAgents MCP server is connected, call scan_iac with focus set to reliability or cost for list 1. The scanner reads infrastructure files only, not application code. If it is not connected, run: npx -y @skaleagents/swarm scan --changed`,
  },
  {
    slug: "app-and-infra-review-checklist",
    published: "2026-12-04",
    title: "App and infrastructure review checklist",
    summary: "One reusable checklist for the files a change touches in an app repository: infrastructure, CI, dependencies, and committed secrets.",
    audience: "Your chat reviews differ from run to run, and you want one checklist that covers the app repository and its infrastructure files.",
    outcome: "A single findings list for the change, grouped by file type, that you can re-run and compare, with the application logic review kept separate.",
    checklist: [
      "Infrastructure files in the change (Terraform, Kubernetes, CloudFormation, Compose, Dockerfiles) are checked for open ingress, public databases, privilege, and single replicas.",
      "CI workflow files are checked for scripts that expand issue, pull request, or branch-name text from outside contributors.",
      "The lockfile is checked for known CVEs, using exact pinned versions and not package.json ranges.",
      "No file in the change contains a committed key, token, or password.",
      "Findings carry a rule id and a file location, and accepted ones sit in .skaleagents-baseline.json.",
      "A team rule that the scanner does not know is added to .skaleagents-rules.json instead of repeated in review comments.",
      "Application logic, such as authorization and input handling, is reviewed by a person or by the assistant on pasted code. The scanner does not read it.",
    ],
    promptTitle: "App and infrastructure review checklist",
    prompt: `Review the change I paste across the application repository and its infrastructure.

Use only the files I give you. Group findings by file type: infrastructure, CI workflows, dependencies, secrets, application code. Say "not provided" for a group when I gave you no files for it.

For each finding:
- Give the rule id if one exists, the file, and the line.
- Say what it exposes or breaks, in one sentence.
- Give one change.

Keep application code findings in their own group and mark them as read from pasted text, because no scanner checked them.

If the SkaleAgents MCP server is connected, call scan_iac on the infrastructure and CI files and scan_dependencies on the lockfile. If it is not, run: npx -y @skaleagents/swarm scan --changed --cves --fail-on high`,
  },
];

export function publicResourcePath(resource: Pick<PublicResource, "slug">): string {
  return `/resources/${resource.slug}`;
}

const relatedSlugs: Record<string, readonly string[]> = {
  "public-exposure-review": ["open-ingress-rule-review", "public-database-review", "wildcard-iam-review"],
  "wildcard-iam-review": ["public-exposure-review", "container-privilege-review", "repeatable-review-notes"],
  "container-privilege-review": ["public-exposure-review", "wildcard-iam-review", "single-replica-review"],
  "dependency-cve-scan": ["repeatable-review-notes", "pre-deploy-reliability-review", "open-ingress-rule-review"],
  "single-replica-review": ["kubernetes-single-point-of-failure-review", "pre-deploy-reliability-review", "ai-workload-cost-latency-review"],
  "kubernetes-single-point-of-failure-review": ["kubernetes-spof-linter-or-ai-review", "single-replica-review", "pre-deploy-reliability-review"],
  "kubernetes-spof-linter-or-ai-review": ["kubernetes-single-point-of-failure-review", "single-replica-review", "pre-deploy-reliability-review"],
  "public-database-review": ["open-ingress-rule-review", "public-exposure-review", "pre-deploy-reliability-review"],
  "pre-deploy-reliability-review": ["single-replica-review", "repeatable-review-notes", "public-database-review"],
  "repeatable-review-notes": ["pre-deploy-reliability-review", "dependency-cve-scan", "app-and-infra-review-checklist"],
  "app-and-infra-review-checklist": ["repeatable-review-notes", "dependency-cve-scan", "open-ingress-rule-review"],
  "open-ingress-rule-review": ["public-exposure-review", "public-database-review", "repeatable-review-notes"],
  "ai-workload-cost-latency-review": ["single-replica-review", "pre-deploy-reliability-review", "container-privilege-review"],
};

export function relatedResources(slug: string): PublicResource[] {
  return (relatedSlugs[slug] ?? []).flatMap((related) => publicResourceBySlug(related) ?? []);
}

export function publicResourceBySlug(slug: string): PublicResource | undefined {
  return publicResources.find((resource) => resource.slug === slug);
}

export function resourcesIndexMarkdown(): string {
  return [
    "# Free resources",
    "",
    "Checklists and prompts for a review you run in your own assistant. Reading a page does not start an audit.",
    "",
    ...publicResources.map((resource) => `- [${resource.title}](https://skaleagents.com${publicResourcePath(resource)}.md): ${resource.summary}`),
    "",
  ].join("\n");
}

export function resourceMarkdown(slug: string): string | null {
  const resource = publicResourceBySlug(slug);
  if (!resource) return null;
  return [
    `# ${resource.title}`,
    "",
    resource.summary,
    "",
    resource.audience,
    "",
    "## What you should get",
    "",
    resource.outcome,
    "",
    "## Checklist",
    "",
    ...resource.checklist.map((item) => `- ${item}`),
    "",
    ...(resource.limits ? ["## What the review reads, and what it does not prove", "", resource.limits, ""] : []),
    ...(resource.links ? ["## Tools to use with it", "", ...resource.links.map((link) => `- [${link.label}](${link.href.startsWith("http") ? link.href : `https://skaleagents.com${link.href}`}): ${link.note}`), ""] : []),
    `## ${resource.promptTitle}`,
    "",
    resource.prompt,
    "",
    "## Related resources",
    "",
    ...relatedResources(resource.slug).map((related) => `- [${related.title}](https://skaleagents.com${publicResourcePath(related)}.md)`),
    "",
    `The HTML page is https://skaleagents.com${publicResourcePath(resource)}. Use Actions there to copy the prompt or open it in an assistant.`,
    "",
  ].join("\n");
}
