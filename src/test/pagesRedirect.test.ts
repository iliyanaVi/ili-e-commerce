import { expect, it, vi } from "vitest";

import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

function getScript(path: string) {
  const html = readFileSync(path, "utf8");
  const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
  if (!script) throw new Error(`Missing redirect script in ${path}`);
  return script.replaceAll("%BASE_URL%", "/ili-e-commerce/");
}

it("preserves the path, query and fragment when redirecting a nested route", () => {
  const original = new URL(
    "https://example.com/ili-e-commerce/products/1?color=red%26blue#details",
  );
  const replace = vi.fn<(url: string) => void>();
  runInNewContext(getScript("public/404.html"), {
    URL,
    window: {
      location: {
        origin: original.origin,
        pathname: original.pathname,
        search: original.search,
        hash: original.hash,
        replace,
      },
    },
  });

  expect(replace).toHaveBeenCalledOnce();
  const call = replace.mock.lastCall;
  if (!call) throw new Error("Missing redirect");
  const redirect = new URL(call[0]);
  expect(redirect.origin + redirect.pathname).toBe(
    "https://example.com/ili-e-commerce/",
  );
  expect(redirect.searchParams.get("__spa_redirect")).toBe(
    original.pathname + original.search + original.hash,
  );

  const replaceState = vi.fn();
  runInNewContext(getScript("index.html"), {
    URL,
    URLSearchParams,
    window: { location: redirect, history: { replaceState } },
  });
  expect(replaceState).toHaveBeenCalledWith(
    null,
    "",
    original.pathname + original.search + original.hash,
  );
});

it("does not restore redirects outside the application base", () => {
  const replaceState = vi.fn();
  const location = new URL(
    "https://example.com/ili-e-commerce/?__spa_redirect=%2Fili-e-commerce%2F..%2Fother",
  );
  runInNewContext(getScript("index.html"), {
    URL,
    URLSearchParams,
    window: { location, history: { replaceState } },
  });
  expect(replaceState).not.toHaveBeenCalled();
});
