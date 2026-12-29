// Weekly posts: docs/blog-writing.md. At least one new post per week.
export type PublicPostSection = {
  heading: string;
  paragraphs: readonly string[];
};

export type PublicPost = {
  slug: string;
  title: string;
  description: string;
  date: string;
  /** Monday morning Asia/Dhaka, ISO-8601 with +06:00. A minute between 09:10 and 11:00. Absent means already public. */
  publishAt?: string;
  summary: string;
  sections: readonly PublicPostSection[];
  links: readonly { href: string; label: string }[];
};

export const publicPosts: readonly PublicPost[] = [
  {
    slug: "find-action-star-in-an-iam-policy",
    title: "Find Action: \"*\" in an IAM policy before you merge",
    description: "Action: \"*\" allows every AWS action the statement can reach. Search the diff for it, check Resource next, and know what a clean scan leaves out.",
    date: "2027-02-01",
    publishAt: "2027-02-01T09:58:00+06:00",
    summary: "An Allow statement with \"Action\": \"*\" grants every action on whatever Resource names. It's one short line in a diff, and it's easy to approve.",
    sections: [
      {
        heading: "Search for the star, then read Resource",
        paragraphs: [
          "In JSON you're looking for `\"Action\": \"*\"` or `\"Action\": [\"*\"]`. In a Terraform `aws_iam_policy_document` it's `actions = [\"*\"]`. Read `Effect` first, because a `Deny` with a star takes access away. On an `Allow`, look at `Resource` next. `\"*\"` there too means every action on every resource, which is administrator access.",
          "Then ask what the code calls. A job that reads one bucket needs `s3:GetObject` on that bucket's objects, not `*`. Service wildcards like `s3:*` are narrower and still include deleting buckets. Some actions can't be limited to one resource, so a lone `Resource: \"*\"` isn't automatically wrong. If you don't know the calls, ask the author before you guess a list.",
        ],
      },
      {
        heading: "Scan the file, then search it anyway",
        paragraphs: [
          "I ran `npx -y @skaleagents/swarm scan policy.json --fail-on high` (version 0.12.3) on a policy that allowed `\"*\"`. It reported `HIGH IAM001 Wildcard permission detected` and exited 1. It did the same for `actions = [\"*\"]` in an `aws_iam_policy_document` block, and for a policy written with `jsonencode`. A `Deny` with a star passed.",
          "Don't read a clean run as proof. In a JSON policy it let `s3:*` through, though it flagged the same wildcard in Terraform. It found nothing for `actions = var.a` with no value in the file. Run `grep -rniE 'actions?\\b.*\"\\*\"' .` over the change, and open any list that's split across lines. A scan reads the text you give it. It doesn't know what the role can do in your account, including what other attached policies grant.",
        ],
      },
    ],
    links: [
      { href: "/checks/wildcard-iam-permissions", label: "Wildcard IAM permissions check" },
      { href: "/resources/wildcard-iam-review", label: "Wildcard IAM review" },
      { href: "/blog/replace-permissions-write-all", label: "Replace permissions: write-all in GitHub Actions" },
    ],
  },
  {
    slug: "what-0-0-0-0-0-in-an-ingress-rule-opens",
    title: "What 0.0.0.0/0 in an ingress rule really opens",
    description: "0.0.0.0/0 in an ingress rule lets any IPv4 address try the port. Read the port range and what sits behind it, then narrow the source before you merge.",
    date: "2027-01-25",
    publishAt: "2027-01-25T09:46:00+06:00",
    summary: "An ingress rule with 0.0.0.0/0 accepts traffic from any IPv4 address. How bad that is depends on the port and on what is attached to the group, and both are usually in the same change.",
    sections: [
      {
        heading: "Read the port range before the CIDR",
        paragraphs: [
          "`cidr_blocks = [\"0.0.0.0/0\"]` means any IPv4 source. The IPv6 version is `::/0`. In an `ingress` block, look at `from_port` and `to_port` next. 443 on a load balancer is usually the point. 22 is SSH, 3389 is Remote Desktop, 5432 is Postgres and 3306 is MySQL, and none of those needs the whole internet. A protocol of `\"-1\"` means every protocol and every port.",
          "Then find what uses the group. A rule only matters if something behind it can be reached, so check whether the instance or database has a public address and whether its subnet routes to an internet gateway. If it can't be reached today, the rule is still waiting for the day someone moves it. Replace the open range with the CIDR of your VPN or office, or allow the app's security group as the source.",
        ],
      },
      {
        heading: "Scan the file, then know what it missed",
        paragraphs: [
          "I put a port 22 rule open to `0.0.0.0/0` in a throwaway `a.tf` and ran `npx -y @skaleagents/swarm scan a.tf --fail-on high`. It reported `HIGH NET001 Broad network exposure` and exited 1. With the source set to `10.0.0.0/16` it found nothing and exited 0. It also flagged `::/0`, and an `aws_vpc_security_group_ingress_rule` with `cidr_ipv4` open on 5432. An egress rule to `0.0.0.0/0` passed.",
          "It doesn't judge the port for you. The same rule on 443 was flagged too, so a public web listener needs a person to say it's on purpose. When I replaced the list with `var.allowed`, it found nothing, because the value isn't in the text. No finding doesn't prove the network is private. After you apply, read the live rules in your cloud console or CLI.",
        ],
      },
    ],
    links: [
      { href: "/checks/public-network-access", label: "Public network access check" },
      { href: "/resources/open-ingress-rule-review", label: "Open ingress rule review" },
      { href: "/blog/dont-leave-a-database-publicly-accessible", label: "Don't leave a database publicly accessible" },
    ],
  },
  {
    slug: "dont-leave-a-database-publicly-accessible",
    title: "Don't leave a database publicly accessible",
    description: "One line, publicly_accessible = true, can put a database on the internet. Find it in a Terraform change, flip it, and check the security group and subnet too.",
    date: "2027-01-18",
    publishAt: "2027-01-18T10:19:00+06:00",
    summary: "A database with publicly_accessible = true can be reached from the internet. The line is easy to find in a diff, and it isn't the only thing that opens the door.",
    sections: [
      {
        heading: "Search the diff for publicly_accessible = true",
        paragraphs: [
          "In Terraform, `publicly_accessible = true` on an `aws_db_instance` asks for a public address on the database. Search the change for it before you merge. Set it to `false` and reach the database from inside the network, through a VPN, a bastion host, or a private connection from the app.",
          "I put that line in a throwaway `bad.tf` and ran `npx -y @skaleagents/swarm scan bad.tf --fail-on high`. It reported `HIGH DB001 Database publicly accessible` and exited 1. With the line set to `false` it found nothing and exited 0. The check reads the text you give it, and it covers Terraform, CloudFormation, Kubernetes, Pulumi YAML, a Pulumi program, and Docker Compose.",
        ],
      },
      {
        heading: "Then read the group and the subnet",
        paragraphs: [
          "The flag is one way in. A security group that opens 5432 or 3306 to `0.0.0.0/0` is another, and so is a subnet whose route table sends `0.0.0.0/0` to an internet gateway. Flipping the flag and leaving those alone doesn't close the path. Read the database, the group and the route together, which is what the public database review checklist does.",
          "Know what the scan can't see. I set `publicly_accessible = var.public` and it found nothing, because the value is computed outside the text. The same limit applies to a setting that lives in another module or a console click. No finding doesn't prove the database is private, so check the real setting in your cloud console or CLI after you apply.",
        ],
      },
    ],
    links: [
      { href: "/checks/public-database", label: "Public database check" },
      { href: "/resources/public-database-review", label: "Public database review" },
      { href: "/resources/open-ingress-rule-review", label: "Open ingress rule review" },
    ],
  },
  {
    slug: "one-replica-means-one-point-of-failure-in-kubernetes",
    title: "One replica means one point of failure in Kubernetes",
    description: "A Deployment with one replica is down whenever its pod is. Run two or more, spread them, add a budget, then drain a node to prove traffic keeps flowing.",
    date: "2027-01-11",
    publishAt: "2027-01-11T10:08:00+06:00",
    summary: "A Deployment with one replica is down whenever its one pod is, and a node drain does that on purpose. Two replicas on different nodes, plus a budget, keeps the service up. Draining a node proves it.",
    sections: [
      {
        heading: "Two replicas is the floor, not the fix",
        paragraphs: [
          "A Deployment that doesn't set `replicas` runs one pod. So does `replicas: 1`. When that pod is evicted, crashes, or sits on a node you're about to patch, nothing serves traffic until the Deployment schedules a new pod and its readiness probe passes. That gap is the outage.",
          "Going to two doesn't finish the job. Two pods on one node die together when the node does. Add `topologySpreadConstraints` or `podAntiAffinity` so the scheduler splits them across nodes, and a PodDisruptionBudget with `minAvailable: 1` so a drain can't evict both at once. Watch the reverse trap too: `minAvailable: 1` on a single pod makes the drain refuse to evict it, and the node never empties.",
        ],
      },
      {
        heading: "Prove it with a drain",
        paragraphs: [
          "On a test cluster, start a loop against the service. Find the node with `kubectl get pods -o wide`, then run `kubectl drain <node> --ignore-daemonsets --delete-emptydir-data`. With one replica the loop fails until the replacement is ready. With two on different nodes and a budget it keeps answering. Run `kubectl uncordon <node>` when you're done.",
          "A review of the manifest finds the cause before you run the drill. Paste the Deployment into the single replica prompt, or run the SkaleAgents scanner on it. It flags a single workload replica with no autoscaler as medium, and a serving container with no readiness probe. It reads the files only. It can't see the replica count an autoscaler sets at runtime or how many nodes you have, so keep the drain as the proof.",
        ],
      },
    ],
    links: [
      { href: "/resources/kubernetes-single-point-of-failure-review", label: "Kubernetes single point of failure review" },
      { href: "/resources/single-replica-review", label: "Single replica review" },
      { href: "/mcp-config", label: "MCP config" },
    ],
  },
  {
    slug: "a-connection-pool-of-one-queues-every-request",
    title: "A connection pool of 1 queues every request",
    description: "A pool capped at one connection makes every request wait for the one before it. Raise the number, then prove the second call no longer waits.",
    date: "2027-01-04",
    publishAt: "2027-01-04T10:31:00+06:00",
    summary: "One connection in the pool means one request at a time. The second request is not slow because your query is slow, it is waiting for a connection that another request is holding.",
    sections: [
      {
        heading: "The pool size is the queue",
        paragraphs: [
          "The line is `pool_size=1` in SQLAlchemy, `maximumPoolSize=1` in HikariCP, or `new Pool({ max: 1 })` in node-postgres. Each one leaves the application a single connection. Two requests arrive, the second waits until the first commits or rolls back, and its measured latency becomes the first request's remaining work plus its own.",
          "The one-connection-pool check reads pasted source text for a pool capped at one, and calls it high severity. It reads the text, not a live pool, so a limit that comes from a library default and never appears in your code is outside it. A finding means the line is in the file. It does not mean the pool is the reason a request is slow.",
        ],
      },
      {
        heading: "Prove it with two calls at once",
        paragraphs: [
          "Run two requests through the same code path and make the query slow enough to overlap. `SELECT pg_sleep(2)` works in Postgres. Fire both with `curl -s -o /dev/null -w '%{time_total}\\n' http://127.0.0.1:8000/health &` twice and read the two timings. With a pool of one, the second finishes at roughly twice the sleep. With a pool of four, both finish at about the sleep.",
          "Then size it against the database, not against hope. Postgres has `max_connections`, and every app instance opens its own pool, so three replicas at 20 is 60 connections before anything else connects. Set a number you can explain, watch for waits and timeouts, and leave a timeout on the checkout too, so a saturated pool fails instead of hanging.",
        ],
      },
    ],
    links: [
      { href: "/checks/one-connection-pool", label: "One-connection pool" },
      { href: "/checks/disabled-timeout", label: "Disabled timeout" },
      { href: "/prompts", label: "Prompt library" },
    ],
  },
  {
    slug: "give-outbound-calls-a-timeout",
    title: "Give outbound calls a timeout",
    description: "A timeout of 0 means wait forever. Set a finite connect and read timeout on the client, then prove it fires against a listener that never answers.",
    date: "2026-12-28",
    publishAt: "2026-12-28T10:52:00+06:00",
    summary: "A request with no timeout waits as long as the other end keeps the socket open. The line that causes it is short, and you can test the fix on your own machine in a minute.",
    sections: [
      {
        heading: "Zero means wait forever",
        paragraphs: [
          "In Go, `http.Client{Timeout: 0}` is not a fast timeout. A zero timeout means none, so the request waits until the other end answers or the connection drops. Python's `requests` behaves the same when you leave the argument off: with no timeout, the call has no time limit. A plain `curl` will also sit on a server that holds the connection open.",
          "The disabled-timeout check reads source text for a timeout set to 0, false, or none. It reads the text you paste, not a running process, so a limit that lives only in the running process is outside it. A finding means the line is in the file. It does not mean the service is hanging right now.",
        ],
      },
      {
        heading: "Set it on the client, then watch it fire",
        paragraphs: [
          "Write two numbers: how long to wait for the connection, and how long to wait for the response. `requests` takes `timeout=5` and applies it to both, or `(3, 10)` to split them. The read timeout covers the server that accepted the connection and then went quiet, which is the failure that hangs a worker. Keep the number above your slowest good call, or you turn a working request into an error.",
          "Prove it with a listener that never answers. Run `nc -l 9999`, which accepts on port 9999 and writes nothing, then point the client at `http://127.0.0.1:9999/` and time the call. Without a timeout it hangs until you interrupt it. With one, it fails in about the number you wrote. Do that once per client before it merges, and log the value you set next to the URL, because the next person reading the log will want to know which limit fired.",
        ],
      },
    ],
    links: [
      { href: "/checks/disabled-timeout", label: "Disabled timeout" },
      { href: "/checks/retry-and-timeout-patterns", label: "Retry and timeout patterns" },
      { href: "/prompts", label: "Prompt library" },
    ],
  },
  {
    slug: "which-dependency-scanner-should-you-use",
    title: "Which dependency scanner should you use",
    description: "Test each dependency scanner on one known-vulnerable pin, then break its lookup and read the exit code. Keep the one that fails the build when it should.",
    date: "2026-12-21",
    publishAt: "2026-12-21T09:37:00+06:00",
    summary: "A feature page won't tell you which scanner is right. Two tests will: give each one a pin you know is bad, then cut off its advisory lookup.",
    sections: [
      {
        heading: "Test it on a pin you know is bad",
        paragraphs: [
          "Make a throwaway project with `\"lodash\": \"4.17.15\"` in `package.json`, run `npm install --package-lock-only`, and point every scanner at the lockfile. Same input each time. I ran `npm audit --audit-level=high` and it exited 1 with \"1 high severity vulnerability\" and GHSA advisory links.",
          "I ran `npx -y @skaleagents/swarm scan --cves --fail-on high package-lock.json` on the same lockfile. It also exited 1, but it listed five findings by CVE, three high and two medium, each with a fixed version. Different ID scheme, different count, same pin. Neither is wrong. Advisories change, so rerun it when you test. Pick the output your team will actually triage.",
        ],
      },
      {
        heading: "Break the lookup, then read the exit code",
        paragraphs: [
          "A scanner that can't reach its advisory source shouldn't pass the build. Point `npm audit --registry=http://127.0.0.1:9` at a dead address and it exits 1 with \"audit endpoint returned an error\". `pnpm audit` has an `--ignore-registry-errors` flag, and its help says it uses exit code 0 when the registry responds with an error. That helps a flaky CI job. It also turns an outage into a green build, so keep it off the security gate.",
          "Then check three more things. What it reads: the lockfile pins, not the ranges in `package.json`. What leaves your machine: the SkaleAgents scan sends package names and versions to api.osv.dev and nothing else. What it skips: the audit command your package manager ships covers that ecosystem only, and this scan reads `package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`, `composer.lock`, `requirements.txt` with `==` pins, and `go.sum`. It does not cover container images, OS packages, Cargo, or Gemfile.",
        ],
      },
    ],
    links: [
      { href: "/resources/dependency-cve-scan", label: "Dependency CVE scan" },
      { href: "/blog/scan-dependencies-for-cves", label: "How to scan your dependencies for CVEs" },
      { href: "/checks/dependency-range-is-floating", label: "Dependency range is floating" },
    ],
  },
  {
    slug: "scan-dependencies-for-cves",
    title: "How to scan your dependencies for CVEs",
    description: "Scan the lockfile, not package.json, for known CVEs, fail the build on high severity, and re-run it daily to catch advisories published after you merge.",
    date: "2026-12-14",
    publishAt: "2026-12-14T10:05:00+06:00",
    summary: "An advisory names the versions it affects, so scan the lockfile you ship. One command lists each vulnerable package with its CVE, severity, and fixed version.",
    sections: [
      {
        heading: "Scan the lockfile, not package.json",
        paragraphs: [
          "`package.json` holds ranges. The lockfile holds the versions you actually install, and an advisory names the versions it affects. Run `npx -y @skaleagents/swarm scan --cves --fail-on high pnpm-lock.yaml`. It reads `package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`, `composer.lock`, `requirements.txt` with `==` pins, and `go.sum`. No lockfile, no answer, so commit one first.",
          "Only package names and versions go to api.osv.dev. Your source and the lockfile text stay on your machine. Each finding is a package and version, the CVE, the severity, and the fixed versions. `--fail-on high` exits 1 when a finding is high or critical, which is the line you want in CI. A failed lookup is not a clean run. Treat it as unchecked.",
        ],
      },
      {
        heading: "Fix inside your major, then schedule it",
        paragraphs: [
          "For each critical or high finding, take the smallest upgrade that stays in your current major version, then read what else the lockfile change pulls in. If the only fix is a new major, that's a decision for a pull request. If you accept a CVE for now, record it in `.skaleagents-baseline.json` and put the reason in the pull request. The scan picks that file up on its own. Don't just let it scroll past in the log.",
          "Add a workflow with a `schedule:` trigger that runs the same command once a day. A pull request check only knows the advisories that exist when you open it, so one published next week stays invisible until the next scan. This reads lockfiles only. Container images, OS packages, Cargo, and Gemfile aren't covered.",
        ],
      },
    ],
    links: [
      { href: "/resources/dependency-cve-scan", label: "Dependency CVE scan" },
      { href: "/checks/dependency-range-is-floating", label: "Dependency range is floating" },
      { href: "/blog/pin-the-action-to-a-commit", label: "Pin the GitHub Action to a commit" },
    ],
  },
  {
    slug: "replace-permissions-write-all",
    title: "Replace permissions: write-all in GitHub Actions",
    description: "permissions: write-all hands the workflow token write access to every scope. Start from contents: read and add only the write a job needs.",
    date: "2026-12-07",
    publishAt: "2026-12-07T10:23:00+06:00",
    summary: "permissions: write-all gives the workflow's GITHUB_TOKEN write access to every scope. The check reads the workflow. It does not change it.",
    sections: [
      {
        heading: "write-all is the finding",
        paragraphs: [
          "The line is `permissions: write-all`. The workflow-permissions-are-broad check looks for that value. It also flags a `pull_request_target` workflow that sets `contents: write`. It reads the workflow YAML. It does not change the workflow.",
          "Spreading it over a multi-line block doesn't help. A block that grants write-all, or `contents: write` on `pull_request_target`, is still this finding. The safe edit only replaces an exact `permissions: write-all` line, so a block is yours to rewrite.",
        ],
      },
      {
        heading: "Start from contents: read",
        paragraphs: [
          "Put `permissions:` with `contents: read` at the top of the workflow. Once you name one scope, GitHub sets every scope you didn't name to none. Then give the one write a job needs, like `pull-requests: write` for a job that comments, on that job only. A job's own `permissions` replaces the workflow's for that job.",
          "On `pull_request_target`, keep contents read-only. That trigger runs with the base repository's token and secrets while the change can come from a fork. Checking out the pull request's code there is a separate check.",
        ],
      },
    ],
    links: [
      { href: "/checks/workflow-permissions-are-broad", label: "Workflow permissions are broad" },
      { href: "/checks/pull-request-target-checkout", label: "Pull request target checkout of PR code" },
      { href: "/blog/pull-request-target-checks-out-the-pr", label: "pull_request_target should not check out PRs" },
    ],
  },
  {
    slug: "dont-echo-a-secret-in-the-workflow",
    title: "Don't echo a secret in a GitHub Actions run",
    description: "A run script that echoes a secrets expression is the finding. The check reads the workflow and does not run the job.",
    date: "2026-11-23",
    publishAt: "2026-11-23T09:51:00+06:00",
    summary: "run: echo ${{ secrets.API_KEY }} puts the secret in the script output. The check reads the workflow. It does not run the job.",
    sections: [
      {
        heading: "The echo is the finding",
        paragraphs: [
          "The line is `run: echo ${{ secrets.API_KEY }}`. The workflow-prints-a-secret check looks for a run script that echoes or prints a `${{ secrets. }}` expression. It reads the workflow YAML. It does not run the workflow.",
          "`run: echo \"hello\"` is not this finding. An env mapping that names `secrets.GITHUB_TOKEN` and does not print it is not this finding either.",
        ],
      },
      {
        heading: "Take it out of the script output",
        paragraphs: [
          "The suggested next step is to remove the secret from the script output. If the step needs the value, set it on `env` and use that name in the command. Don't echo the `${{ secrets. }}` expression.",
          "Echoing a shell variable that holds the secret is not the line this check looks for. I would still block that echo in review. Search the workflow for `secrets.` inside a `run` script. That expression is the line to delete. Copying `.env` into an image is a different check.",
        ],
      },
    ],
    links: [
      { href: "/checks/workflow-prints-a-secret", label: "Workflow prints a secret" },
      { href: "/checks/secret-file-copied-into-an-image", label: "Secret file copied into an image" },
      { href: "/blog/pin-the-action-to-a-commit", label: "Pin the action to a commit" },
    ],
  },
  {
    slug: "dont-pipe-curl-to-bash",
    title: "Don't pipe curl to bash in a Dockerfile",
    description: "A RUN that pipes curl or wget into a shell builds whatever that URL returns, and the check only reads the Dockerfile.",
    date: "2026-11-16",
    publishAt: "2026-11-16T09:41:00+06:00",
    summary: "RUN curl -fsSL https://example.com/install.sh | bash builds whatever that URL returns today. The check reads the Dockerfile. It does not download the script.",
    sections: [
      {
        heading: "The pipe is the finding",
        paragraphs: [
          "The line is `RUN curl -fsSL https://example.com/install.sh | bash`. `wget` piped to `sh` is the same shape. The remote-script check looks for a Dockerfile `RUN` that downloads with curl or wget and pipes it to sh or bash. It reads the Dockerfile text. It does not fetch the remote script.",
          "A download that is saved to a file and not piped to a shell is not this finding. `RUN curl -fsSL https://example.com/install.sh -o install.sh` does not match. The same pipe in a package.json `postinstall` script is a different check.",
        ],
      },
      {
        heading: "Read the file, then pin the sum",
        paragraphs: [
          "The suggested next step is to download the script, review it, and pin a checksum before you run it. Saving the file is what takes the line out of this finding. The checksum is still the next step the check names, because a later build can fetch a different file from the same URL. The check does not fetch the script, so it cannot tell you the sum is the one you read.",
          "Write the script to a file, check `sha256sum -c` against the sum from the copy you read, then run that file. Drop the Dockerfile on the review and point at the `RUN`. A pipe to `bash` or `sh` is the line to change.",
        ],
      },
    ],
    links: [
      { href: "/checks/remote-script-piped-to-a-shell", label: "Remote script piped to a shell" },
      { href: "/checks/package-script-pipes-a-download-to-a-shell", label: "Package script piped to a shell" },
      { href: "/blog/dockerfile-user-is-not-root", label: "End the Dockerfile on a user" },
    ],
  },
  {
    slug: "pull-request-target-checks-out-the-pr",
    title: "pull_request_target should not check out PRs",
    description: "Why a pull_request_target job that checks out the head SHA runs untrusted code with the base repository's secrets.",
    date: "2026-11-09",
    publishAt: "2026-11-09T10:47:00+06:00",
    summary: "pull_request_target runs in the base repo and can read that repo's secrets. Checking out the pull request head runs the pull request's code in that job.",
    sections: [
      {
        heading: "The trigger and the checkout are one finding",
        paragraphs: [
          "A workflow with `on: pull_request_target` runs in the base repository. It can read that repository's secrets. The workflow that matters is the one on the base branch, which is why a fork can hit it before anyone merges the fork's workflow change.",
          "The checkout this check is written for is `ref: ${{ github.event.pull_request.head.sha }}`, or the same idea with `head.ref`. The pull-request-target check looks for `pull_request_target` together with a checkout of the head ref or head sha. It reads the workflow YAML. It does not open the pull request. A `pull_request` workflow is not this finding. A `pull_request_target` job that checks out only the base repository is not this finding either. Both halves have to be in the file you paste.",
        ],
      },
      {
        heading: "Read the diff without running it",
        paragraphs: [
          "If the job only needs the diff, fetch the diff and print the paths. Don't `actions/checkout` the head, and don't `run` a script from the pull request. If the job has to build the pull request, use `pull_request`. A `pull_request` from a fork does not receive the base repository's secrets. A `pull_request` from a branch in the same repository can.",
          "Paste the workflow. Quote the `on:` block and the checkout `ref`. `permissions: contents: write` is a different line. This check does not read it. `uses: actions/checkout@main` is the action-pin check.",
        ],
      },
    ],
    links: [
      { href: "/checks/pull-request-target-checkout", label: "Pull request target check" },
      { href: "/checks/action-pinned-to-main", label: "Action pinned to @main" },
      { href: "/blog/pin-the-action-to-a-commit", label: "Pin the action to a commit" },
    ],
  },
  {
    slug: "pin-the-action-to-a-commit",
    title: "Pin the GitHub Action to a commit",
    description: "Why actions/checkout@main is a moving build, and what to put on the uses line instead.",
    date: "2026-11-02",
    publishAt: "2026-11-02T09:32:00+06:00",
    summary: "uses: actions/checkout@main builds whatever that branch points at today. A SHA names the commit you read. A tag can still move.",
    sections: [
      {
        heading: "A branch name is not a version",
        paragraphs: [
          "The line `- uses: actions/checkout@main` names a branch. `main` moves. So does `master`. The next push to that action changes your workflow, and you will not get a diff in your own pull request when that happens. The action-pinned-to-main check looks for `@main` and `@master`. Its example is `actions/checkout@main`. It does not look up the action repository, and it does not invent a SHA when the workflow only names a branch. It does not flag `@v4`.",
          "A release tag can still be moved by whoever owns the tag. A 40-character commit SHA names one commit. Moving the branch does not change that commit. The check accepts a release tag or a full SHA. I still want the SHA on the `uses` line, because the tag can move. That is the review bar.",
        ],
      },
      {
        heading: "Copy the SHA you actually read",
        paragraphs: [
          "Open the commit you read and copy that SHA onto the `uses` line: `actions/checkout@` followed by the 40 hex characters. A comment can keep the tag name. A local action, `uses: ./actions/build`, is your code. This check is about someone else's action.",
          "Paste the workflow and ask for the `uses` line. If it still says `@main` or `@master`, that is the comment. A `pull_request_target` checkout of the pull request head is a different check. Pinning the SHA does not make that checkout safe.",
        ],
      },
    ],
    links: [
      { href: "/checks/action-pinned-to-main", label: "Action pinned to @main" },
      { href: "/checks/pull-request-target-checkout", label: "Pull request target check" },
      { href: "/resources/dependency-cve-scan", label: "Dependency CVE scan" },
      { href: "/blog/dockerfile-user-is-not-root", label: "End the Dockerfile on a user" },
    ],
  },
  {
    slug: "dockerfile-user-is-not-root",
    title: "End the Dockerfile on a user that is not root",
    description: "The last USER instruction is the user the container starts as. USER root, USER 0, or no USER at all leaves it as root.",
    date: "2026-10-26",
    publishAt: "2026-10-26T10:15:00+06:00",
    summary: "The last USER line wins. If that line is root or 0, or if the Dockerfile has no USER, the check flags it.",
    sections: [
      {
        heading: "The last USER is the one that runs",
        paragraphs: [
          "The container-runs-as-root check reads the Dockerfile text. It flags a last `USER` of `root` or `0`, or a file with no `USER` instruction. It does not build the image. A comment is not a `USER` line. A name that shows up only in `CMD` is not one either. No finding does not prove the container that is running is unprivileged.",
          "Each Docker stage has its own user, and the last stage is the image you ship. A `USER` in an earlier stage does not apply to the last stage. If the last stage has no `USER` line, say so in review. The check is written for the last `USER` in the file, or for no `USER` at all.",
        ],
      },
      {
        heading: "Name a user the image already has",
        paragraphs: [
          "End the last stage on a user the image already has: `USER node`, `USER nginx`, or a user you created with `useradd` in that file. That is the check's suggested next step. `USER 1000` is not this finding. The check does not build the image, so a passing file still does not prove that user exists when the container starts. If the process must bind to port 80, move it above 1024 or name the capability you mean. `USER root` is not the fix for a low port.",
          "Paste the Dockerfile and ask for the last `USER` line. If there is no `USER` line, that is the finding.",
        ],
      },
    ],
    links: [
      { href: "/checks/container-runs-as-root", label: "Container runs as root" },
      { href: "/resources/container-privilege-review", label: "Container privilege review" },
      { href: "/blog/set-a-memory-limit", label: "Set a memory limit" },
    ],
  },
  {
    slug: "set-a-memory-limit",
    title: "Set a memory limit on the container",
    description: "mem_limit: 0 and a missing Kubernetes memory limit let one container consume the host.",
    date: "2026-10-19",
    publishAt: "2026-10-19T09:23:00+06:00",
    summary: "A container with no memory limit, or with mem_limit set to 0, can grow until the host runs out of memory.",
    sections: [
      {
        heading: "Zero is not a limit",
        paragraphs: [
          "In Compose, `mem_limit: 0` means no cap. Leaving `mem_limit` out means the same thing. `mem_reservation` is not a cap. In a Pod, a container with no `resources.limits.memory` has no memory limit in that file. `resources.requests.memory` does not set one.",
          "The missing-memory-limit check looks for a container with no memory limit, or a Compose memory limit of 0. It reads the workload text. It does not measure live memory use. A limit that exists only as a cluster policy, outside the file, is not visible to it. When the host runs out of memory, the kernel does not have to kill the container that grew.",
        ],
      },
      {
        heading: "Write the number on the container",
        paragraphs: [
          "Delete `mem_limit: 0`. Don't lower it and call that a limit. Put a number you can explain on that container: `mem_limit: 512m` in Compose, or `resources.limits.memory: 512Mi` in the Pod. A limit on a sibling container does not cover this one.",
          "Paste the Compose file or the manifest and ask for the limit line, with the container name. If the line is missing, say so. Don't assume the cluster adds one later.",
        ],
      },
    ],
    links: [
      { href: "/checks/missing-memory-limit", label: "Missing memory limit" },
      { href: "/resources/container-privilege-review", label: "Container privilege review" },
      { href: "/blog/docker-socket-is-host-root", label: "The Docker socket is root on the host" },
    ],
  },
  {
    slug: "docker-socket-is-host-root",
    title: "The Docker socket is root on the host",
    description: "Why a Compose volume for /var/run/docker.sock hands the container the machine that runs Docker.",
    date: "2026-10-12",
    summary: "A Compose volume for /var/run/docker.sock lets that container talk to the Docker API on the host.",
    sections: [
      {
        heading: "The socket is the Docker API",
        paragraphs: [
          "The usual Compose line is `/var/run/docker.sock:/var/run/docker.sock`. The socket is the Docker API. A process that can write to it can create a container, mount the host filesystem, and start that container as root. The mount does not drop that privilege.",
          "A Kubernetes `hostPath` of `/var/run/docker.sock` is the same kind of mount. The Docker socket check looks for a socket mount or another host path, including that Compose volume. It reads the manifest or Compose file. It does not inspect a running host. A socket mounted only at runtime, outside the file, is outside the check. `privileged: true` on a Kubernetes container is a different check.",
        ],
      },
      {
        heading: "Mount the directory the job needs",
        paragraphs: [
          "Ask for the directory the job writes, such as `./artifacts:/work`, or a named volume. Those cannot start a container on the host. If the job must build an image, keep the builder outside the app container and give it a credential for one repository.",
          "Paste the file and quote the volume line. If a tool's setup says to mount the socket, that sentence is the thing to question.",
        ],
      },
    ],
    links: [
      { href: "/resources/container-privilege-review", label: "Container privilege review" },
      { href: "/checks/docker-socket", label: "Docker socket check" },
      { href: "/checks/elevated-container-privileges", label: "Elevated container check" },
    ],
  },
  {
    slug: "review-terraform-before-you-merge",
    title: "Review Terraform before you merge",
    description: "What to look for in a Terraform diff before it opens a port or a policy you cannot take back.",
    date: "2026-10-06",
    summary: "A merge is a bad time to discover that a security group allows the internet. Read reachability in the diff before you read the IAM.",
    sections: [
      {
        heading: "Read the diff for reachability, then for identity",
        paragraphs: [
          "Start with who can connect. Look for cidr_blocks, an ingress block, publicly_accessible, or a bucket ACL. If the diff adds 0.0.0.0/0, name the port. The public-network-access check reads that text. It looks for 0.0.0.0/0 or ::/0 used as a source outside an explicit egress rule. A public range that appears only in a comment is not an ingress rule. The check does not connect to a cloud account.",
          "Then read the IAM. actions = [\"*\"] is the pattern the wildcard-IAM check is written for. A Resource of \"*\" in the same statement is still worth a comment in review. The network line gets the comments. The policy line is the one that ships.",
        ],
      },
      {
        heading: "Paste the file, not a summary of the file",
        paragraphs: [
          "An assistant will invent a resource name if you only describe the change. Paste the .tf file, or the plan snippet that shows the address. Ask it to quote the line.",
          "The public exposure checklist and the wildcard IAM checklist are written for that paste.",
        ],
      },
    ],
    links: [
      { href: "/resources/public-exposure-review", label: "Public exposure review" },
      { href: "/resources/wildcard-iam-review", label: "Wildcard IAM review" },
      { href: "/prompts", label: "Prompt library" },
    ],
  },
  {
    slug: "what-a-cloud-review-actually-checks",
    title: "What a cloud review actually checks",
    description: "The difference between a checklist you run yourself and a review check that only sees the text you submit.",
    date: "2026-10-06",
    summary: "A review can only talk about the file in front of it. This is what that file is expected to contain, and what a finding does not prove.",
    sections: [
      {
        heading: "The check looks at text you already have",
        paragraphs: [
          "SkaleAgents review checks read infrastructure text: Terraform, CloudFormation, Kubernetes, a Dockerfile, Compose, a workflow. They do not log into the account. If the risky setting is only in the console, the check cannot see it.",
          "A finding means the text contains the pattern. It does not mean the account is safe. No finding does not prove the setting is absent outside that file.",
        ],
      },
      {
        heading: "Use a checklist when you are not ready to submit a job",
        paragraphs: [
          "The free resources are the same questions, written so you can run them in the assistant you already use. I use the container privilege review on a manifest before it goes to a cluster.",
          "When you want those questions saved on a job, the review checks page lists what each check looks for.",
        ],
      },
    ],
    links: [
      { href: "/checks", label: "Review checks" },
      { href: "/resources/container-privilege-review", label: "Container privilege review" },
      { href: "/resources", label: "Free resources" },
    ],
  },
  {
    slug: "hand-a-devops-prompt-to-your-assistant",
    title: "Hand a DevOps prompt to Claude or ChatGPT",
    description: "How to open a SkaleAgents prompt in Claude, ChatGPT, or another assistant without retyping it.",
    date: "2026-10-06",
    summary: "The prompt is only useful if it lands in the chat you already have open. Actions copies it, or opens the assistant with the text filled in.",
    sections: [
      {
        heading: "Open it, or copy the shape you need",
        paragraphs: [
          "On a prompt, a bot, or a free resource, Actions lists Claude, ChatGPT, Grok, Grokbot, Codex, Perplexity, and Gemini. Claude, ChatGPT, Grok, and Perplexity get the prompt in the link when the encoded body is at most 1800 characters. Codex opens the Codex page and does not put the prompt in the link.",
          "Copy plain text for the body alone. Copy as markdown when you want a heading above the body. Copy for an agent when the next assistant needs the task name and the rule: use only the context you provide, and ask if a file, log, or config is missing.",
        ],
      },
      {
        heading: "Gemini, Grokbot, and long prompts",
        paragraphs: [
          "Gemini always copies that agent handoff and opens Gemini. Grokbot copies the same handoff, including the page's .md URL when one exists, and opens Grok Bot at x.ai/bot, because Grok Bot has no public prefill link. Copy for an agent does the same. The notice says to paste it. The same copy happens for a prefilled assistant when the encoded body is longer than 1800 characters. The notice then says the link was too long to prefill.",
          "After it opens, paste the config or the log under the prompt. The prompt cannot review a file it never received.",
        ],
      },
    ],
    links: [
      { href: "/prompts", label: "Prompt library" },
      { href: "/resources", label: "Free resources" },
      { href: "/mcp-config", label: "MCP config" },
    ],
  },
];

export function publicPostPath(post: Pick<PublicPost, "slug">): string {
  return `/blog/${post.slug}`;
}

export function isPostPublished(post: Pick<PublicPost, "publishAt">, now = new Date()): boolean {
  if (!post.publishAt) return true;
  const publishAt = Date.parse(post.publishAt);
  return Number.isFinite(publishAt) && now.getTime() >= publishAt;
}

export function publishedPosts(now = new Date()): readonly PublicPost[] {
  return publicPosts.filter((post) => isPostPublished(post, now));
}

export function publicPostBySlug(slug: string, now = new Date()): PublicPost | undefined {
  return publishedPosts(now).find((post) => post.slug === slug);
}

export function blogIndexMarkdown(now = new Date()): string {
  return [
    "# Blog",
    "",
    "Short notes on reviewing infrastructure and handing a prompt to an assistant.",
    "",
    ...publishedPosts(now).map((post) => `- [${post.title}](https://skaleagents.com${publicPostPath(post)}.md): ${post.summary}`),
    "",
  ].join("\n");
}

export function postMarkdown(slug: string, now = new Date()): string | null {
  const post = publicPostBySlug(slug, now);
  if (!post) return null;
  return [
    `# ${post.title}`,
    "",
    post.summary,
    "",
    `Published ${post.date}.`,
    "",
    ...post.sections.flatMap((section) => [
      `## ${section.heading}`,
      "",
      ...section.paragraphs.flatMap((paragraph) => [paragraph, ""]),
    ]),
    "## Related",
    "",
    ...post.links.map((link) => `- [${link.label}](https://skaleagents.com${link.href})`),
    "",
  ].join("\n");
}
