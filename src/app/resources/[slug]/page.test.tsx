import { expect, it } from "vitest";
import ResourcePage from "./page";
import { ldScripts } from "@/lib/ld-script-test-helper";
import { publicResources } from "@/lib/public-resources";

it("puts the first-published date in the resource Article markup", async () => {
  const resource = publicResources[0];
  const page = await ResourcePage({ params: Promise.resolve({ slug: resource.slug }) });
  const [graph] = ldScripts(page) as { "@graph": { "@type": string; datePublished?: string }[] }[];
  expect(graph["@graph"].find((node) => node["@type"] === "Article")?.datePublished).toBe(resource.published);
});
