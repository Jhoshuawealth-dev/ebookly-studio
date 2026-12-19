import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { pageCatalog } from "@/lib/page-catalog";
import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
});

const paths = ["/", "/how-it-works", "/pricing", "/login", "/signup", "/signin", "/vendor/signin", "/vendor/signup", "/onboarding", "/studio", "/studio/create", "/studio/my-books", "/studio/editor/example", "/marketplace", "/marketplace/category/business", "/book/quiet-leadership", "/store/daniel-ferro", "/cart", "/library", ...pageCatalog.map(page => page.path)];
describe("Approved page inventory", () => {
 it.each([...new Set(paths)])("matches %s to its own content page", path => {
  const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
  const match = router.matchRoutes(path).at(-1);
  expect(match?.routeId).not.toBe(rootRouteId);
  expect(match?.pathname).toBe(path);
 });
});
