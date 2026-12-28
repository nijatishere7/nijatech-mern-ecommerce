import { readdirSync, readFileSync, statSync } from "node:fs";
import { cleanup, render, screen } from "@testing-library/react";
import { Suspense, type ComponentType } from "react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ErrorBoundary } from "@/components/shared";
import { lazyPage } from "@/utils";

const products = Array.from({ length: 6 }, (_, i) => ({
  _id: `p${i}`,
  title: `Laptop ${i}`,
  description: "Fast",
  price: 100,
  discountedPrice: 90,
  category: "Laptops",
  brand: "Acer",
  rating: 4,
  images: [`/images/${i}.png`],
}));

describe("a page in its own file", () => {
  const reload = vi.fn();

  beforeEach(() => {
    sessionStorage.clear();
    reload.mockClear();
    vi.stubGlobal("location", { ...window.location, reload });
  });

  const show = (load: () => Promise<{ Page: ComponentType }>) => {
    const Page = lazyPage(load, "Page");
    render(
      <ErrorBoundary>
        <Suspense fallback={<p>loading</p>}>
          <Page />
        </Suspense>
      </ErrorBoundary>,
    );
  };
  const missing = () => Promise.reject(new TypeError("Failed to fetch"));

  it("shows the page once its file is there", async () => {
    show(async () => ({ Page: () => <p>the page</p> }));

    expect(screen.getByText("loading")).toBeTruthy();
    expect(await screen.findByText("the page")).toBeTruthy();
    expect(reload).not.toHaveBeenCalled();
  });

  // React keeps a loading text for 300ms, so the first page must not need one.
  it("shows a page at once when its file came first", async () => {
    const Page = lazyPage(async () => ({ Page: () => <p>the page</p> }), "Page");
    await Page.preload();
    render(<Page />);

    expect(screen.getByText("the page")).toBeTruthy();
  });

  it.each([
    ["/", "HomePage"],
    ["/product/64b0", "ProductDetails"],
    ["/admin/orders", "AdminRouter"],
    ["/nothing/here", "NotFoundPage"],
  ])("knows which file %s needs", async (path, name) => {
    const { preloadPage } = await import("@/routes/pages");
    const page = await preloadPage(path);

    expect(page.default.name).toBe(name);
  }, 20_000);

  it("reloads the site when a new version removed the file", async () => {
    show(missing);

    await vi.waitFor(() => expect(reload).toHaveBeenCalledTimes(1));
    expect(screen.getByText("loading")).toBeTruthy();
  });

  it("shows the error page instead of reloading again and again", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    show(missing);
    await vi.waitFor(() => expect(reload).toHaveBeenCalledTimes(1));
    cleanup();

    show(missing);

    expect(await screen.findByText("Xəta baş verdi")).toBeTruthy();
    expect(reload).toHaveBeenCalledTimes(1);
  });
});

describe("pictures", () => {
  it("loads only the first slide of the home page at once", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (request) =>
        Response.json(
          request.url.endsWith("/category-counts") ? { Laptops: 6 } : products,
        ),
      ),
    );
    const { store } = await import("@/redux/store");
    const { HomePage } = await import("@/pages/public/Home/HomePage");
    const { container } = render(
      <Provider store={store}>
        <MemoryRouter>
          <HomePage />
        </MemoryRouter>
      </Provider>,
    );
    await screen.findByText("Kateqoriyalar");

    const pictures = [...container.querySelectorAll("img")];
    const atOnce = pictures.filter((img) => img.getAttribute("loading") !== "lazy");

    expect(pictures.length).toBeGreaterThan(8);
    expect(atOnce.map((img) => img.getAttribute("src"))).toEqual(["/images/2.png"]);
    expect(atOnce[0].getAttribute("fetchpriority")).toBe("high");
  });

  it("has no picture file over 200 KB", () => {
    const large = readdirSync("public/images").filter(
      (name) => statSync(`public/images/${name}`).size > 200 * 1024,
    );

    expect(large).toEqual([]);
  });
});

describe("vercel.json", () => {
  type Rule = { source: string; headers: { key: string; value: string }[] };
  const { rewrites, headers }: { rewrites: Rule[]; headers: Rule[] } = JSON.parse(
    readFileSync("vercel.json", "utf8"),
  );
  const matches = (source: string, path: string) =>
    new RegExp(`^${source}$`).test(path);
  const opensSite = (path: string) => rewrites.some(({ source }) => matches(source, path));
  const cacheOf = (path: string) =>
    headers
      .filter(({ source }) => matches(source, path))
      .flatMap((entry) => entry.headers)
      .find(({ key }) => key === "Cache-Control")?.value;

  it("lets browsers keep files that have a hash in their name", () => {
    expect(cacheOf("/assets/index-BrPxDf-_.js")).toBe(
      "public, max-age=31536000, immutable",
    );
    expect(cacheOf("/images/kingston_fury.png")).toBe("public, max-age=86400");
    expect(cacheOf("/products")).toBeUndefined();
  });

  // Otherwise the browser would keep the start page in place of the file.
  it("doesn't answer a missing file with the start page", () => {
    expect(opensSite("/assets/old-page.js")).toBe(false);
    expect(opensSite("/products")).toBe(true);
    expect(opensSite("/admin/orders")).toBe(true);
    expect(opensSite("/")).toBe(true);
  });
});
