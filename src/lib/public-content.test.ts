import { expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { llmsTxt, markdownDocument } from "./ai-corpus";
import { blogIndexMarkdown, isPostPublished, postMarkdown, publicPosts, publishedPosts } from "./public-posts";
import { publicResources, relatedResources } from "./public-resources";
import { publicChecks } from "./public-checks";

it("publishes free resources and blog posts in the sitemap, llms.txt, and markdown", async () => {
  expect(new Set(publicResources.map((resource) => resource.slug)).size).toBe(13);
  expect(new Set(publicPosts.map((post) => post.slug)).size).toBe(19);
  expect(publishedPosts(new Date("2026-10-07T12:00:00+06:00"))).toHaveLength(4);
  expect(publishedPosts(new Date("2026-11-09T09:00:00+06:00")).some((post) => post.slug === "pull-request-target-checks-out-the-pr")).toBe(false);
  expect(publishedPosts(new Date("2026-11-16T09:40:00+06:00")).some((post) => post.slug === "dont-pipe-curl-to-bash")).toBe(false);
  const clocks: string[] = [];
  for (const post of publicPosts) {
    if (!post.publishAt) continue;
    const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):00\+06:00$/.exec(post.publishAt);
    expect(match?.[1]).toBe(post.date);
    const minutes = Number(match?.[2]) * 60 + Number(match?.[3]);
    expect(minutes).toBeGreaterThanOrEqual(9 * 60 + 10);
    expect(minutes).toBeLessThanOrEqual(11 * 60);
    expect(new Date(post.publishAt).getUTCDay()).toBe(1);
    clocks.push(post.publishAt.slice(11, 16));
    const opens = new Date(post.publishAt);
    expect(isPostPublished(post, new Date(opens.getTime() - 1000))).toBe(false);
    expect(isPostPublished(post, opens)).toBe(true);
  }
  expect(new Set(clocks).size).toBe(clocks.length);
  const latest = new Date(Math.max(...publicPosts.flatMap((post) => post.publishAt ? [Date.parse(post.publishAt)] : [])));
  expect(publishedPosts(latest)).toHaveLength(19);
  const cvePost = publicPosts.find((post) => post.slug === "scan-dependencies-for-cves");
  const cveOpens = new Date(cvePost?.publishAt ?? "");
  expect(postMarkdown("scan-dependencies-for-cves", new Date(cveOpens.getTime() - 1000))).toBeNull();
  expect(postMarkdown("scan-dependencies-for-cves", cveOpens)).toContain("scan --cves --fail-on high");
  const scannerPost = publicPosts.find((post) => post.slug === "which-dependency-scanner-should-you-use");
  const scannerOpens = new Date(scannerPost?.publishAt ?? "");
  expect(postMarkdown("which-dependency-scanner-should-you-use", new Date(scannerOpens.getTime() - 1000))).toBeNull();
  expect(postMarkdown("which-dependency-scanner-should-you-use", scannerOpens)).toContain("--ignore-registry-errors");
  const publicDbPost = publicPosts.find((post) => post.slug === "dont-leave-a-database-publicly-accessible");
  const publicDbOpens = new Date(publicDbPost?.publishAt ?? "");
  expect(postMarkdown("dont-leave-a-database-publicly-accessible", new Date(publicDbOpens.getTime() - 1000))).toBeNull();
  expect(postMarkdown("dont-leave-a-database-publicly-accessible", publicDbOpens)).toContain("publicly_accessible = true");
  const iamSlug = "find-action-star-in-an-iam-policy";
  const iamOpens = new Date(publicPosts.find((post) => post.slug === iamSlug)?.publishAt ?? "");
  expect(postMarkdown(iamSlug, new Date(iamOpens.getTime() - 1000))).toBeNull();
  expect(postMarkdown(iamSlug, iamOpens)).toContain("aws_iam_policy_document");
  const ingressSlug = "what-0-0-0-0-0-in-an-ingress-rule-opens";
  const ingressOpens = new Date(publicPosts.find((post) => post.slug === ingressSlug)?.publishAt ?? "");
  expect(postMarkdown(ingressSlug, new Date(ingressOpens.getTime() - 1000))).toBeNull();
  expect(postMarkdown(ingressSlug, ingressOpens)).toContain("HIGH NET001");
  const memoryLimit = publicPosts.find((post) => post.slug === "set-a-memory-limit");
  const memoryLimitOpens = new Date(memoryLimit?.publishAt ?? "");
  const beforeMemoryLimit = new Date(memoryLimitOpens.getTime() - 1000);
  expect(postMarkdown("set-a-memory-limit", beforeMemoryLimit)).toBeNull();
  expect(blogIndexMarkdown(beforeMemoryLimit)).not.toContain("set-a-memory-limit");
  expect(postMarkdown("set-a-memory-limit", memoryLimitOpens)).toContain("mem_limit: 0");
  expect(blogIndexMarkdown(memoryLimitOpens)).toContain("set-a-memory-limit");
  const originalFetch = globalThis.fetch;
  globalThis.fetch = () => Promise.reject(new Error("offline"));
  let entries: Awaited<ReturnType<typeof sitemap>> = [];
  try {
    entries = await sitemap();
  } finally {
    globalThis.fetch = originalFetch;
  }
  const urls = entries.map((entry) => entry.url);
  const lastModified = (url: string) => entries.find((entry) => entry.url === url)?.lastModified;
  expect(lastModified("https://skaleagents.com/blog/docker-socket-is-host-root")).toBe("2026-10-12");
  expect(lastModified("https://skaleagents.com/pricing")).toBeUndefined();
  expect(urls).toContain("https://skaleagents.com/resources");
  expect(urls).toContain("https://skaleagents.com/resources/public-exposure-review");
  expect(urls).toContain("https://skaleagents.com/blog");
  expect(urls).toContain("https://skaleagents.com/blog/review-terraform-before-you-merge");
  expect(urls).toContain("https://skaleagents.com/blog/docker-socket-is-host-root");
  for (const post of publicPosts) {
    const url = `https://skaleagents.com/blog/${post.slug}`;
    if (isPostPublished(post)) expect(urls).toContain(url);
    else expect(urls).not.toContain(url);
  }
  const text = llmsTxt();
  expect(text).toContain("](https://skaleagents.com/resources.md)");
  expect(text).toContain("](https://skaleagents.com/resources/wildcard-iam-review.md)");
  expect(text).toContain("](https://skaleagents.com/blog/hand-a-devops-prompt-to-your-assistant.md)");
  for (const post of publicPosts) {
    const link = `](https://skaleagents.com/blog/${post.slug}.md)`;
    if (isPostPublished(post)) expect(text).toContain(link);
    else expect(text).not.toContain(post.slug);
  }
  const resource = markdownDocument("/resources/container-privilege-review");
  expect(resource).toContain("Docker socket");
  expect(resource).toContain("Review the container spec");
  const post = markdownDocument("/blog/what-a-cloud-review-actually-checks");
  expect(post).toContain("do not log into the account");
  expect(markdownDocument("/resources/dependency-cve-scan")).toContain("scan_dependencies");
  for (const slug of ["single-replica-review", "public-database-review", "pre-deploy-reliability-review", "repeatable-review-notes", "open-ingress-rule-review", "ai-workload-cost-latency-review", "app-and-infra-review-checklist", "kubernetes-single-point-of-failure-review", "kubernetes-spof-linter-or-ai-review"]) {
    expect(markdownDocument(`/resources/${slug}`)).toContain("npx -y @skaleagents/swarm scan");
  }
  expect(markdownDocument("/resources/missing")).toBeNull();
  expect(markdownDocument("/blog/missing")).toBeNull();
});

it("keeps every post title under the 70 character limit once the site suffix is added", () => {
  for (const post of publicPosts) expect(`${post.title} | SkaleAgents`.length, post.slug).toBeLessThanOrEqual(70);
});

it("keeps the pull_request_target post title within the 60 characters Ahrefs flags", () => {
  const post = publicPosts.find((candidate) => candidate.slug === "pull-request-target-checks-out-the-pr");
  expect(`${post?.title} | SkaleAgents`.length).toBeLessThanOrEqual(60);
});

it("links the dependency CVE scan from a blog post so it has more than one inbound link", () => {
  expect(publicPosts.some((post) => post.links.some((link) => link.href === "/resources/dependency-cve-scan"))).toBe(true);
});

it("states what the Kubernetes single point of failure review reads and does not prove, and links the reviewers", () => {
  const markdown = markdownDocument("/resources/kubernetes-single-point-of-failure-review");
  expect(markdown).toContain("PodDisruptionBudget");
  expect(markdown).toContain("podAntiAffinity");
  expect(markdown).toContain("readiness probe");
  expect(markdown).toContain("What the review reads, and what it does not prove");
  expect(markdown).toContain("It does not prove the service survives one");
  expect(markdown).toContain("https://skaleagents.com/bot-directory/01a1118c-8e3e-73ae-bd39-9fee3949f337");
  expect(markdown).toContain("https://skaleagents.com/mcp-config");
  expect(markdown).not.toContain("\u2014");
});

it("compares Kubernetes linters honestly and keeps external reference links absolute", () => {
  const markdown = markdownDocument("/resources/kubernetes-spof-linter-or-ai-review");
  expect(markdown).toContain("kube-score");
  expect(markdown).toContain("Polaris");
  expect(markdown).toContain("KubeLinter");
  expect(markdown).toContain("That is fewer rules than any of the three linters");
  expect(markdown).toContain("(https://github.com/zegl/kube-score/blob/master/README_CHECKS.md)");
  expect(markdown).not.toContain("https://skaleagents.comhttps");
  expect(markdown).toContain("(https://skaleagents.com/resources/kubernetes-single-point-of-failure-review)");
});

it("links every free resource to three other existing resources", () => {
  for (const resource of publicResources) {
    const related = relatedResources(resource.slug);
    expect(related).toHaveLength(3);
    expect(related.map((item) => item.slug)).not.toContain(resource.slug);
    expect(markdownDocument(`/resources/${resource.slug}`)).toContain(`/resources/${related[0].slug}.md`);
  }
});

it("links each free resource from at least one other resource", () => {
  const linked = new Set(publicResources.flatMap((resource) => relatedResources(resource.slug).map((item) => item.slug)));
  expect(publicResources.map((resource) => resource.slug).filter((slug) => !linked.has(slug))).toEqual([]);
});

it("dates every free resource and check with the day it was first published", () => {
  const dated = [...publicResources, ...publicChecks];
  for (const item of dated) {
    expect(item.published, item.slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(Number.isNaN(Date.parse(item.published)), item.slug).toBe(false);
    expect(Date.parse(item.published), item.slug).toBeLessThanOrEqual(Date.now());
  }
});
