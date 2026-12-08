import { expect, it } from "vitest";
import PublicCheckPage from "./page";
import { ldScripts } from "@/lib/ld-script-test-helper";
import { publicChecks } from "@/lib/public-checks";

it("puts the first-published date in the check Article markup", async () => {
  const check = publicChecks[0];
  const page = await PublicCheckPage({ params: Promise.resolve({ slug: check.slug }) });
  const [article] = ldScripts(page) as { "@type": string; datePublished?: string }[];
  expect(article["@type"]).toBe("Article");
  expect(article.datePublished).toBe(check.published);
});
