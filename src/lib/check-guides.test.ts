import { expect, it } from "vitest";
import { markdownDocument } from "./ai-corpus";
import { guidedCheckSlugs, guideResourceSlugs, guidesForCheck } from "./check-guides";
import { publicCheckBySlug } from "./public-checks";
import { publicPosts } from "./public-posts";
import { publicResourceBySlug } from "./public-resources";

it("maps only real checks to real resources", () => {
  for (const slug of guidedCheckSlugs) expect(publicCheckBySlug(slug), slug).toBeDefined();
  for (const slug of guideResourceSlugs) expect(publicResourceBySlug(slug), slug).toBeDefined();
});

it("links a check to its resource and to the posts that cite it", () => {
  const paths = guidesForCheck({ slug: "dependency-range-is-floating" }, new Date("2026-12-22T00:00:00+06:00")).map((guide) => guide.path);
  expect(paths).toContain("/resources/dependency-cve-scan");
  expect(paths.some((path) => path.startsWith("/blog/"))).toBe(true);
  expect(new Set(paths).size).toBe(paths.length);
});

it("keeps a scheduled post off the check page until it publishes", () => {
  const post = publicPosts.find((item) => item.slug === "dont-leave-a-database-publicly-accessible")!;
  const opens = new Date(post.publishAt!);
  const paths = (now: Date) => guidesForCheck({ slug: "public-database" }, now).map((guide) => guide.path);
  expect(paths(new Date(opens.getTime() - 1000))).not.toContain(`/blog/${post.slug}`);
  expect(paths(opens)).toContain(`/blog/${post.slug}`);
});

it("lists the guides in the markdown copy and leaves the heading out when there are none", () => {
  expect(markdownDocument("/checks/public-database")).toContain("[Public database review](https://skaleagents.com/resources/public-database-review.md)");
  expect(guidesForCheck({ slug: "container-image-scan" })).toEqual([]);
  expect(markdownDocument("/checks/container-image-scan")).not.toContain("## Related guides");
});
