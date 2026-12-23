import type { PublicCheck } from "./public-checks";
import { publicPostPath, publishedPosts } from "./public-posts";
import { publicResourceBySlug, publicResourcePath } from "./public-resources";

export type CheckGuide = { title: string; path: string; summary: string };

/** The free resource whose checklist covers the same line as the check. A check with no close match is left out. */
const resourceForCheck: Record<string, readonly string[]> = {
  "public-network-access": ["open-ingress-rule-review", "public-exposure-review"],
  "public-input-on-a-terraform-module": ["open-ingress-rule-review", "public-exposure-review"],
  "referenced-value-is-public": ["open-ingress-rule-review", "public-exposure-review"],
  "substituted-value-is-public": ["open-ingress-rule-review", "public-exposure-review"],
  "joined-value-is-public": ["open-ingress-rule-review", "public-exposure-review"],
  "mapped-value-is-public": ["open-ingress-rule-review", "public-exposure-review"],
  "public-database": ["public-database-review", "public-exposure-review"],
  "wildcard-iam-permissions": ["wildcard-iam-review"],
  "iam-policy-allows-every-action": ["wildcard-iam-review"],
  "policy-allows-any-principal": ["wildcard-iam-review"],
  "iam-condition-allows-every-address": ["wildcard-iam-review"],
  "elevated-container-privileges": ["container-privilege-review"],
  "helm-privileged-container": ["container-privilege-review"],
  "docker-socket": ["container-privilege-review"],
  "container-runs-as-root": ["container-privilege-review"],
  "missing-memory-limit": ["container-privilege-review", "ai-workload-cost-latency-review"],
  "disabled-timeout": ["pre-deploy-reliability-review"],
  "retry-and-timeout-patterns": ["pre-deploy-reliability-review", "ai-workload-cost-latency-review"],
  "database-backups-disabled": ["pre-deploy-reliability-review"],
  "autoscaling-capacity": ["single-replica-review"],
  "model-token-consumption": ["ai-workload-cost-latency-review"],
  "ai-api-latency": ["ai-workload-cost-latency-review"],
  "ai-compute-utilization": ["ai-workload-cost-latency-review"],
  "dependency-range-is-floating": ["dependency-cve-scan"],
  "package-script-pipes-a-download-to-a-shell": ["dependency-cve-scan"],
  "possible-aws-access-key": ["app-and-infra-review-checklist"],
  "private-key-material-in-source": ["app-and-infra-review-checklist"],
};

/** Resources for the check, then published posts that link to it. A scheduled post stays out until its publishAt. */
export function guidesForCheck(check: Pick<PublicCheck, "slug">, now = new Date()): CheckGuide[] {
  const resources = (resourceForCheck[check.slug] ?? []).flatMap((slug) => {
    const resource = publicResourceBySlug(slug);
    return resource ? [{ title: resource.title, path: publicResourcePath(resource), summary: resource.summary }] : [];
  });
  const posts = publishedPosts(now)
    .filter((post) => post.links.some((link) => link.href === `/checks/${check.slug}`))
    .map((post) => ({ title: post.title, path: publicPostPath(post), summary: post.summary }));
  return [...resources, ...posts];
}

export const guidedCheckSlugs = Object.keys(resourceForCheck);
export const guideResourceSlugs = [...new Set(Object.values(resourceForCheck).flat())];
