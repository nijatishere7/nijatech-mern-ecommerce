import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { Provider } from "react-redux";
import { Link, MemoryRouter, Route, Routes, useLocation } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

const product = (id: string, title: string) => ({
  _id: id,
  title,
  price: 100,
  discountedPrice: null,
  description: title,
  rating: 4,
  images: ["/l.png"],
  brand: "Acer",
  category: "Laptops",
});

let answer: object | null; // what the search endpoint returns
let requests: URL[];

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });

beforeEach(() => {
  requests = [];
  answer = { products: [product("p1", "Swift")], total: 1, page: 1, pages: 1 };
  vi.stubGlobal(
    "fetch",
    vi.fn(async (request: Request) => {
      const url = new URL(request.url);
      if (url.pathname.endsWith("/products/brands")) {
        return json({ Laptops: ["Acer", "HP"], Monitors: ["Samsung"] });
      }
      requests.push(url);
      return answer ? json(answer) : json({ message: "Server error" }, 500);
    }),
  );
});

const Address = () => <output>{useLocation().search}</output>;

const open = async (path: string) => {
  const { store } = await import("@/redux/store");
  const { ProductsPage } = await import("@/pages/public/Products/ProductsPage");
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <Address />
        <Link to="/products">all products</Link>
        <Routes>
          <Route path="/products" element={<ProductsPage />} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
  await screen.findByRole("heading", { level: 1 });
  await waitFor(() => expect(screen.queryAllByText(/yüklənir/i)).toEqual([]));
};
const address = () => new URLSearchParams(document.querySelector("output")!.textContent);
const lastRequest = () => requests.at(-1)!.searchParams;
const title = () => screen.getByRole("heading", { level: 1 }).textContent;
// The filters are drawn twice; the second copy is the phone menu.
const sidebar = () => within(screen.getAllByRole("region", { name: "Filtrlər" })[0]);

describe("catalog filters", () => {
  it("asks the server for what the address says", async () => {
    await open("/products?category=Laptops&brand=acer&brand=hp&sort=price-low&page=2");

    expect(requests).toHaveLength(1);
    expect(requests[0].pathname).toMatch(/\/api\/products\/search$/);
    expect(lastRequest().getAll("brand")).toEqual(["acer", "hp"]);
    expect(lastRequest().get("category")).toBe("Laptops");
    expect(lastRequest().get("sort")).toBe("price-low");
    expect(lastRequest().get("page")).toBe("2");
  });

  it("forgets the category when all products are opened", async () => {
    await open("/products?category=Monitors");
    expect(title()).toBe("Monitorlar");
    await sidebar().findByLabelText("Samsung");

    fireEvent.click(screen.getByText("all products"));

    await waitFor(() => expect(title()).toBe("Bütün məhsullar"));
    await waitFor(() => expect(lastRequest().has("category")).toBe(false));
    expect(sidebar().queryByLabelText("Samsung")).toBeNull();
  });

  it("puts a chosen category in the address and drops the brands and the page", async () => {
    await open("/products?category=Laptops&brand=acer&sort=rating&page=2");

    fireEvent.click(sidebar().getByRole("button", { name: "Monitorlar" }));

    await waitFor(() => expect(address().get("category")).toBe("Monitors"));
    expect(address().has("brand")).toBe(false);
    expect(address().has("page")).toBe(false);
    expect(address().get("sort")).toBe("rating");
  });

  it("uses one name for a category everywhere", async () => {
    await open("/products?category=Graphics+Cards");

    expect(title()).toBe("Qrafik Kartlar");
    expect(sidebar().getByRole("button", { name: "Qrafik Kartlar" })).toBeTruthy();
    expect(document.body.textContent).not.toContain("Grafik");
  });

  it("adds and removes brands in the address", async () => {
    await open("/products?category=Laptops");

    fireEvent.click(await sidebar().findByLabelText("Acer"));
    fireEvent.click(sidebar().getByLabelText("HP"));
    expect(address().getAll("brand")).toEqual(["acer", "hp"]);

    fireEvent.click(sidebar().getByLabelText("Acer"));
    expect(address().getAll("brand")).toEqual(["hp"]);
    expect(title()).toBe("Noutbuklar");
  });

  it("keeps the sort order in the address", async () => {
    await open("/products?page=2");

    fireEvent.change(screen.getByRole("combobox"), { target: { value: "price-high" } });

    expect(address().get("sort")).toBe("price-high");
    expect(address().has("page")).toBe(false);
    await waitFor(() => expect(lastRequest().get("sort")).toBe("price-high"));
  });

  it("names the brands only when the category has some", async () => {
    await open("/products?category=Laptops");
    expect(await sidebar().findByText("Brendlər")).toBeTruthy();
    cleanup();

    await open("/products?category=RAM"); // not in the answer about brands
    expect(sidebar().queryByText("Brendlər")).toBeNull();
  });

  it("offers only orders that work", async () => {
    await open("/products");

    expect(screen.queryByText("Populyar")).toBeNull();
    expect(screen.getByRole<HTMLSelectElement>("combobox").value).toBe("newest");
  });
});

describe("active filters", () => {
  const ALL = "/products?search=razer&category=Laptops&brand=hp&discount=true&sort=rating&page=2";
  const chips = () => within(screen.getByRole("group", { name: "Seçilmiş filtrlər" }));

  it("are all listed by name", async () => {
    await open(ALL);
    await sidebar().findByLabelText("HP");

    expect(chips().getAllByRole("button").map((chip) => chip.textContent)).toEqual([
      "“razer”",
      "Endirimlər",
      "Noutbuklar",
      "HP",
      "Hamısını təmizlə",
    ]);
  });

  it.each([
    ["“razer”", "search"],
    ["Endirimlər", "discount"],
    ["Noutbuklar", "category"],
    ["HP", "brand"],
  ])("%s goes away alone", async (label, name) => {
    await open(ALL);
    await sidebar().findByLabelText("HP");

    fireEvent.click(chips().getByRole("button", { name: `${label}: filtri sil` }));

    const left = ["search", "discount", "category", "brand"].filter((key) => address().has(key));
    expect(left).toEqual(["search", "discount", "category", "brand"].filter((key) => key !== name));
    expect(address().get("sort")).toBe("rating");
    expect(address().has("page")).toBe(false);
  });

  it("go away together and keep the order", async () => {
    await open(ALL);

    fireEvent.click(chips().getByRole("button", { name: "Hamısını təmizlə" }));

    expect([...address().keys()]).toEqual(["sort"]);
  });

  it("can be cleared in the phone window", async () => {
    await open(ALL);

    fireEvent.click(screen.getByRole("button", { name: "Filtrlər" }));
    fireEvent.click(
      within(screen.getByRole("dialog", { name: "Filtrlər" })).getByRole("button", { name: "Təmizlə" }),
    );

    expect([...address().keys()]).toEqual(["sort"]);
  });

  it("show nothing when there are none", async () => {
    await open("/products?sort=rating");

    expect(screen.queryByRole("group", { name: "Seçilmiş filtrlər" })).toBeNull();
  });

  it("a chosen category can be left again", async () => {
    await open("/products?category=Laptops");
    const category = () => sidebar().getByRole("button", { name: "Noutbuklar" });
    expect(category().getAttribute("aria-expanded")).toBe("true");

    fireEvent.click(category());

    await waitFor(() => expect(category().getAttribute("aria-expanded")).toBe("false"));
    expect(address().has("category")).toBe(false);
  });
});

describe("catalog title", () => {
  const photos = () =>
    [...document.querySelectorAll(".stage img")].map((img) => img.getAttribute("src"));

  it("stands beside the number of products", async () => {
    await open("/products?category=Laptops");

    const box = screen.getByRole("heading", { level: 1 }).parentElement!;
    expect(within(box).getByText("1 məhsul tapıldı")).toBeTruthy();
  });

  it("has three sort orders below it", async () => {
    await open("/products?category=Laptops");

    const options = within(screen.getByRole("combobox"))
      .getAllByRole("option")
      .map((option) => option.textContent);
    // No order by rating: the shop has no reviews.
    expect(options).toEqual(["Ən yenilər", "Qiymət: Aşağıdan yuxarıya", "Qiymət: Yuxarıdan aşağıya"]);
  });

  it("shows the first two products that have a photo", async () => {
    const list = [
      ["a", []],
      ["b", ["/b.png"]],
      ["c", ["/c.png"]],
      ["d", ["/d.png"]],
    ] as const;
    answer = {
      products: list.map(([id, images]) => ({ ...product(id, id), images })),
      total: 4,
      page: 1,
      pages: 1,
    };
    await open("/products");

    expect(photos()).toEqual(["/b.png", "/c.png"]);
  });

  it("keeps no photo of the list before it", async () => {
    const laptops = [product("a", "a"), product("b", "b")]; // both have /l.png
    answer = { products: laptops, total: 2, page: 1, pages: 1 };
    await open("/products?category=Laptops");
    expect(photos()).toEqual(["/l.png", "/l.png"]);

    const monitors = ["x", "y"].map((id) => ({ ...product(id, id), images: [`/${id}.png`] }));
    answer = { products: monitors, total: 2, page: 1, pages: 1 };
    fireEvent.click(sidebar().getByRole("button", { name: "Monitorlar" }));

    await waitFor(() => expect(photos()).toContain("/y.png"));
    expect(photos()).toEqual(["/x.png", "/y.png"]);
  });

  // From 1024px two photos stand beside it, but only from 1280px is there room
  // for the largest size.
  it("is not too large for its longest names on a small laptop", async () => {
    await open("/products?category=Keyboards");

    const sizes = screen.getByRole("heading", { level: 1 }).className.match(/(lg|xl):text-\dxl/g);
    expect(sizes).toEqual(["lg:text-6xl", "xl:text-7xl"]);
  });

  it("stands alone when nothing was found", async () => {
    answer = { products: [], total: 0, page: 1, pages: 1 };
    await open("/products?search=zzz");

    expect(document.querySelector(".stage h1")).toBeTruthy();
    expect(photos()).toEqual([]);
  });

  it("breaks a very long search text", async () => {
    await open(`/products?search=${"x".repeat(80)}`);

    expect(screen.getByRole("heading", { level: 1 }).className).toContain("wrap-break-word");
  });
});

describe("catalog pages", () => {
  it("shows the total and moves between pages", async () => {
    answer = { products: [product("p1", "Swift")], total: 27, page: 1, pages: 3 };
    await open("/products?category=Laptops");

    expect(screen.getByText("27 məhsul tapıldı")).toBeTruthy();
    expect(screen.getByText("Səhifə 1 / 3")).toBeTruthy();
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Əvvəlki" }).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Növbəti" }));

    expect(address().get("page")).toBe("2");
    expect(address().get("category")).toBe("Laptops");
  });

  it("shows no page buttons for a single page", async () => {
    await open("/products");

    expect(screen.queryByText(/Səhifə/)).toBeNull();
  });
});

describe("catalog without products", () => {
  it("says that nothing was found and clears the filters", async () => {
    answer = { products: [], total: 0, page: 1, pages: 1 };
    await open("/products?search=zzz&category=Laptops");

    expect(screen.getByText("Heç bir məhsul tapılmadı")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Filtrləri təmizlə" }));

    expect(document.querySelector("output")!.textContent).toBe("");
  });

  it("offers another try after an error", async () => {
    answer = null;
    const { store } = await import("@/redux/store");
    const { ProductsPage } = await import("@/pages/public/Products/ProductsPage");
    render(
      <Provider store={store}>
        <MemoryRouter>
          <ProductsPage />
        </MemoryRouter>
      </Provider>,
    );
    const retry = await screen.findByRole("button", { name: "Yenidən cəhd et" });

    answer = { products: [product("p1", "Swift")], total: 1, page: 1, pages: 1 };
    fireEvent.click(retry);

    expect(await screen.findByText("Swift")).toBeTruthy();
  });
});

describe("scrolling", () => {
  it("goes to the top for another page of products, not for another filter", async () => {
    const { ScrollToTop } = await import("@/utils");
    const scrollTo = vi.fn();
    vi.stubGlobal("scrollTo", scrollTo);
    render(
      <MemoryRouter>
        <ScrollToTop />
        <Link to="/products?page=2">page</Link>
        <Link to="/products?brand=hp" state={{ keepScroll: true }}>filter</Link>
      </MemoryRouter>,
    );
    scrollTo.mockClear();

    fireEvent.click(screen.getByText("filter"));
    expect(scrollTo).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText("page"));
    expect(scrollTo).toHaveBeenCalledWith(0, 0);
  });
});

describe("header search", () => {
  const openNavbar = async () => {
    const { store } = await import("@/redux/store");
    const { Navbar } = await import("@/components/layouts/MainLayout/Header/Navbar");
    render(
      <Provider store={store}>
        <MemoryRouter>
          <Address />
          <Navbar />
        </MemoryRouter>
      </Provider>,
    );
  };

  it("opens on a phone, searches and closes", async () => {
    await openNavbar();
    const button = screen.getByRole("button", { name: "Axtarış" });
    expect(screen.queryByPlaceholderText("Məhsul axtar...")).toBeNull();

    fireEvent.click(button);
    const input = screen.getByPlaceholderText("Məhsul axtar...");
    expect(document.activeElement).toBe(input);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    fireEvent.change(input, { target: { value: "siçan" } });
    fireEvent.click(screen.getByRole("button", { name: "Axtar" }));

    expect(address().get("search")).toBe("siçan");
    expect(screen.queryByPlaceholderText("Məhsul axtar...")).toBeNull();
  });

  it("closes on a phone with Escape and gives the focus back", async () => {
    await openNavbar();
    const button = screen.getByRole("button", { name: "Axtarış" });
    fireEvent.click(button);

    fireEvent.keyDown(screen.getByPlaceholderText("Məhsul axtar..."), { key: "Escape" });

    expect(screen.queryByPlaceholderText("Məhsul axtar...")).toBeNull();
    expect(document.activeElement).toBe(button);
  });

  it("keeps special characters in the search text", async () => {
    await openNavbar();
    const input = screen.getAllByPlaceholderText(/Axtar/)[0];

    fireEvent.change(input, { target: { value: "a&b +c" } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(address().get("search")).toBe("a&b +c");
  });
});
