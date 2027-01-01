import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { InternalAxiosRequestConfig } from "axios";
import type { ComponentType } from "react";
import toast from "react-hot-toast";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

const user = {
  _id: "u1",
  name: "Aysel",
  role: "user",
  email: "a@example.com",
  phone: "+994501112233",
  address: "Bakı, Nizami küç. 5, mənzil 7",
};
const cartItem = (id: string, title: string, quantity = 2) => ({
  _id: id,
  title,
  price: 100,
  image: "/l.png",
  quantity,
});

beforeEach(() => {
  toast.remove(); // messages outlive a test
  document.body.innerHTML = ""; // so do dialogs
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response("[]", { headers: { "Content-Type": "application/json" } })),
  );
});

type Answer = [status: number, body: unknown];

// Replaces only the network.
const stubApi = async (respond: () => Answer | Promise<Answer>) => {
  const { default: API } = await import("@/api/axios");
  const { AxiosError } = await import("axios");
  const sent: Record<string, unknown>[] = [];
  API.defaults.adapter = async (config: InternalAxiosRequestConfig) => {
    sent.push(JSON.parse(config.data));
    const [status, data] = await respond();
    const response = { data, status, statusText: "", headers: {}, config };
    if (status < 400) return response;
    throw new AxiosError("Request failed", "ERR", config, null, response);
  };
  return sent;
};

const Address = () => <p data-testid="address">{useLocation().pathname}</p>;

const open = async (Page: ComponentType, path = "/", route = path) => {
  const { store } = await import("@/redux/store");
  const { Toasts } = await import("@/components/shared");
  render(
    <Provider store={store}>
      <Toasts position="top-center" top={0} />
      <MemoryRouter initialEntries={[path]}>
        <Address />
        <Routes>
          <Route path={route} element={<Page />} />
          <Route path="*" element={null} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
  return store;
};

const field = (label: string) => screen.getByLabelText<HTMLInputElement>(label);
const type = (label: string, value: string) =>
  fireEvent.change(field(label), { target: { value } });
const submit = () => fireEvent.submit(document.querySelector("form")!);
// The text that a screen reader reads with the field.
const note = (label: string) =>
  document.getElementById(field(label).getAttribute("aria-describedby")!)?.textContent;
const isWrong = (label: string) => field(label).getAttribute("aria-invalid") === "true";

describe("the checkout form", () => {
  beforeEach(() => {
    localStorage.setItem("userInfo", JSON.stringify(user));
    localStorage.setItem(
      "cart_u1",
      JSON.stringify([cartItem("p1", "Laptop"), cartItem("p2", "Mouse")]),
    );
  });

  const openCheckout = async () => {
    const { CheckoutPage } = await import("@/pages/public/Checkout");
    return open(CheckoutPage, "/checkout");
  };

  it("starts with the saved address", async () => {
    await openCheckout();

    expect(field("Tam ünvan").value).toBe(user.address);
  });

  it("explains each wrong field and goes to the first one", async () => {
    await openCheckout();
    type("Ad və Soyad", " ");
    type("Mobil nömrə", "abc");
    type("Tam ünvan", "x");
    submit();

    expect(note("Ad və Soyad")).toMatch(/daxil edin/);
    expect(note("Mobil nömrə")).toMatch(/\+994/);
    expect(note("Tam ünvan")).toMatch(/küçə/);
    expect(document.activeElement).toBe(field("Ad və Soyad"));
    expect(screen.queryByText("Bəli, sifariş et")).toBeNull();

    type("Mobil nömrə", "0501112233");
    expect(isWrong("Mobil nömrə")).toBe(false);
    expect(isWrong("Tam ünvan")).toBe(true);
  });

  it.each(["+994501112233", "994 50 111 22 33", "050 111 22 33", "(050) 111-22-33"])(
    "accepts the phone %s",
    async (phone) => {
      await openCheckout();
      type("Mobil nömrə", phone);
      submit();

      expect(await screen.findByText("Bəli, sifariş et")).toBeTruthy();
    },
  );

  it.each(["", "123", "+99450111223", "05011122334", "+79001112233"])(
    "refuses the phone '%s'",
    async (phone) => {
      await openCheckout();
      type("Mobil nömrə", phone);
      submit();

      expect(isWrong("Mobil nömrə")).toBe(true);
    },
  );

  it("shows beside the product that it ran out", async () => {
    const message = '"Mouse" stokda yoxdur.';
    await stubApi(() => [409, { message, product: "p2" }]);
    await openCheckout();
    submit();
    fireEvent.click(await screen.findByText("Bəli, sifariş et"));

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain(message);
    expect(within(alert).getByRole("link", { name: "Səbəti dəyiş" }).getAttribute("href")).toBe("/cart");
    const row = (title: string) => screen.getByText(title).closest("li")!;
    expect(within(row("Mouse")).getByText("Bu məhsulu sifariş etmək olmur")).toBeTruthy();
    expect(within(row("Laptop")).queryByText("Bu məhsulu sifariş etmək olmur")).toBeNull();
  });

  it("doesn't send the shopper to the cart when the server is down", async () => {
    await stubApi(() => [500, {}]);
    await openCheckout();
    submit();
    fireEvent.click(await screen.findByText("Bəli, sifariş et"));

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toBe("Sifariş göndərilmədi. Yenidən cəhd edin.");
  });
});

describe("the login page", () => {
  const openAuth = async () => {
    const { AuthPage } = await import("@/pages/public/Auth");
    return open(AuthPage, "/auth");
  };

  it("asks for what is missing without calling the server", async () => {
    const sent = await stubApi(() => [200, user]);
    await openAuth();
    type("Email", "aysel");
    submit();

    expect(note("Email")).toMatch(/düzgün/);
    expect(note("Şifrə")).toMatch(/daxil edin/);
    expect(sent).toHaveLength(0);
  });

  it("keeps a refused login on the page until something is typed", async () => {
    await stubApi(() => [401, { message: "Email və ya şifrə yanlışdır" }]);
    await openAuth();
    type("Email", "a@example.com");
    type("Şifrə", "wrong");
    submit();

    expect((await screen.findByRole("alert")).textContent).toBe("Email və ya şifrə yanlışdır");
    type("Şifrə", "other");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("explains the password rules of a new account only when they are broken", async () => {
    const sent = await stubApi(() => [201, user]);
    await openAuth();
    submit();
    fireEvent.click(screen.getByRole("button", { name: "Qeydiyyat" }));
    expect(isWrong("Email")).toBe(false);
    expect(screen.queryByText("Ən az 6 simvol")).toBeNull();

    type("Ad Soyad", "Aysel");
    type("Email", "a@example.com");
    type("Şifrə", "12345");
    type("Şifrə Təkrarı", "123456");
    submit();

    expect(isWrong("Şifrə")).toBe(true);
    expect(note("Şifrə")).toMatch(/ən az 6 simvol/);
    expect(note("Şifrə Təkrarı")).toMatch(/düşmür/);
    expect(sent).toHaveLength(0);
  });

  it("lets password managers fill the fields", async () => {
    await openAuth();
    const fill = (label: string) => field(label).getAttribute("autocomplete");
    expect([fill("Email"), fill("Şifrə")]).toEqual(["email", "current-password"]);

    fireEvent.click(screen.getByRole("button", { name: "Qeydiyyat" }));
    expect(["Ad Soyad", "Şifrə", "Şifrə Təkrarı"].map(fill)).toEqual([
      "name",
      "new-password",
      "new-password",
    ]);
  });
});

describe("the new password page", () => {
  const openReset = async () => {
    const { ResetPassword } = await import("@/pages/public/ResetPassword");
    return open(ResetPassword, "/reset-password/x", "/reset-password/:token");
  };

  it("checks the length and the repeat before sending", async () => {
    const sent = await stubApi(() => [200, {}]);
    await openReset();
    type("Yeni Şifrə", "123");
    type("Şifrəni Təsdiqlə", "1234");
    submit();

    expect(isWrong("Yeni Şifrə")).toBe(true);
    expect(isWrong("Şifrəni Təsdiqlə")).toBe(true);
    expect(sent).toHaveLength(0);
  });

  it.each([
    [400, true],
    [500, false],
  ])("offers a new link only when the old one is bad (%i)", async (status, isOffered) => {
    await stubApi(() => [status, { message: "Token yanlışdır" }]);
    await openReset();
    type("Yeni Şifrə", "123456");
    type("Şifrəni Təsdiqlə", "123456");
    submit();
    await screen.findByRole("alert");

    const link = screen.queryByRole("link", { name: "Yeni link istə" });
    expect(link?.getAttribute("href")).toBe(isOffered ? "/forgot-password" : undefined);
  });
});

describe("changing the password", () => {
  const openSettings = async () => {
    localStorage.setItem("userInfo", JSON.stringify(user));
    const { AccountSettings } = await import("@/pages/public/Profile/AccountSettings");
    return open(() => <AccountSettings user={user as never} />);
  };

  it("asks for every field", async () => {
    const sent = await stubApi(() => [200, {}]);
    await openSettings();
    submit();

    for (const label of ["Cari Şifrə", "Yeni Şifrə"]) expect(isWrong(label)).toBe(true);
    expect(sent).toHaveLength(0);
  });

  it("can't be sent twice and shows a wrong password on the page", async () => {
    let finish = () => {};
    await stubApi(
      () =>
        new Promise((resolve) => {
          finish = () => resolve([400, { message: "Cari şifrə yanlışdır" }]);
        }),
    );
    await openSettings();
    type("Cari Şifrə", "old-one");
    type("Yeni Şifrə", "123456");
    type("Təkrar Yeni Şifrə", "123456");
    submit();
    const button = document.querySelector<HTMLButtonElement>("form [type=submit]")!;
    await waitFor(() => expect(button.disabled).toBe(true));
    await act(async () => finish());

    expect((await screen.findByRole("alert")).textContent).toBe("Cari şifrə yanlışdır");
    expect(button.disabled).toBe(false);
  });
});

describe("removing from the cart", () => {
  it("happens at once and can be undone", async () => {
    localStorage.setItem("cart_guest", JSON.stringify([cartItem("p1", "Laptop", 3)]));
    const { CartPage } = await import("@/pages/public/Cart");
    const store = await open(CartPage, "/cart");

    fireEvent.click(await screen.findByRole("button", { name: "Laptop: səbətdən sil" }));
    expect(store.getState().cart.items).toEqual([]);

    fireEvent.click(await screen.findByRole("button", { name: "Geri qaytar" }));
    expect(store.getState().cart.items).toEqual([cartItem("p1", "Laptop", 3)]);
  });
});

describe("questions", () => {
  const ask = async (isDanger: boolean) => {
    const { confirmAction } = await import("@/utils/confirm");
    const answer = confirmAction({ title: "Silinsin?", confirmText: "Bəli, sil", isDanger });
    const popup = (await screen.findByText("Silinsin?")).closest<HTMLElement>(".swal2-popup")!;
    const color = (button: string) =>
      popup
        .querySelector<HTMLElement>(`.swal2-${button}`)!
        .style.getPropertyValue(`--swal2-${button}-button-background-color`);
    return { answer, colors: [color("confirm"), color("cancel")] };
  };
  const [RED, AUBERGINE, GRAY] = ["#dc2626", "#5a2a55", "#655a66"];

  it("have a red button only for what can't be undone", async () => {
    const { answer, colors } = await ask(true);
    expect(colors).toEqual([RED, GRAY]);
    fireEvent.click(screen.getByText("Bəli, sil"));
    expect(await answer).toBe(true);
  });

  it("are aubergine otherwise, and can be refused", async () => {
    const { answer, colors } = await ask(false);
    expect(colors).toEqual([AUBERGINE, GRAY]);
    fireEvent.click(screen.getByText("Xeyr"));
    expect(await answer).toBe(false);
  });
});

it("at most two messages show at a time", async () => {
  await open(() => null);
  act(() => {
    for (const text of ["one", "two", "three"]) toast(text);
  });

  // A dismissed message fades out for a second.
  await waitFor(() => expect(screen.queryByText("one")).toBeNull(), { timeout: 3000 });
  expect(screen.getByText("two")).toBeTruthy();
  expect(screen.getByText("three")).toBeTruthy();
});

describe("the profile picture", () => {
  it("is changed from the camera button, one upload at a time", async () => {
    localStorage.setItem("userInfo", JSON.stringify(user));
    let finish = () => {};
    const { default: API } = await import("@/api/axios");
    API.defaults.adapter = async (config) => {
      const isUpload = config.url === "/auth/profile/avatar";
      if (isUpload) await new Promise<void>((resolve) => (finish = resolve));
      const data = isUpload ? { ...user, avatar: "/new.png" } : [];
      return { data, status: 200, statusText: "OK", headers: {}, config };
    };
    const { ProfilePage } = await import("@/pages/public/Profile/ProfilePage");
    await open(ProfilePage, "/profile");

    const input = screen.getByLabelText<HTMLInputElement>("Profil şəklini dəyiş");
    expect(input.labels![0].querySelector(".lucide-camera")).toBeTruthy();

    fireEvent.change(input, { target: { files: [new File(["x"], "a.png")] } });
    await waitFor(() => expect(input.disabled).toBe(true));
    await act(async () => finish());

    expect((await screen.findByAltText("Profil şəkli")).getAttribute("src")).toBe("/new.png");
    expect(input.disabled).toBe(false);
  });

  describe("menu", () => {
    const choice = (name: string) => screen.queryByRole("button", { name });
    const menuButton = () => choice("Profil şəkli");
    const savedUser = () => JSON.parse(localStorage.getItem("userInfo")!);

    // Opens the profile of someone with or without a picture.
    const openProfile = async (avatar: string, status = 200) => {
      localStorage.setItem("userInfo", JSON.stringify({ ...user, avatar }));
      vi.resetModules();
      const sent: string[] = [];
      vi.stubGlobal(
        "fetch",
        vi.fn(async ({ method, url }: Request) => {
          sent.push(`${method} ${new URL(url).pathname}`);
          const body = status < 400 ? { _id: user._id, avatar: "" } : { message: "Server xətası" };
          return new Response(JSON.stringify(body), {
            status,
            headers: { "Content-Type": "application/json" },
          });
        }),
      );
      const { default: API } = await import("@/api/axios");
      API.defaults.adapter = async (config) => ({
        data: [],
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      });
      const { ProfilePage } = await import("@/pages/public/Profile/ProfilePage");
      await open(ProfilePage, "/profile");
      return sent;
    };

    it("is there only when there is a picture, else the file window opens at once", async () => {
      await openProfile("");

      expect(menuButton()).toBeNull();
      const input = field("Profil şəklini dəyiş");
      const openWindow = vi.fn();
      input.addEventListener("click", openWindow);
      fireEvent.click(document.querySelector(".lucide-camera")!);
      expect(openWindow).toHaveBeenCalledOnce();
    });

    it("opens from the camera and offers to change or remove the picture", async () => {
      await openProfile("/old.png");
      expect(choice("Şəkli dəyiş")).toBeNull();
      expect(choice("Şəkli sil")).toBeNull();

      fireEvent.click(document.querySelector(".lucide-camera")!);

      expect(menuButton()!.getAttribute("aria-expanded")).toBe("true");
      expect(choice("Şəkli sil")).toBeTruthy();
      const input = document.querySelector<HTMLInputElement>("input[type=file]")!;
      const openWindow = vi.fn();
      input.addEventListener("click", openWindow);
      fireEvent.click(choice("Şəkli dəyiş")!);
      expect(openWindow).toHaveBeenCalledOnce();
      expect(choice("Şəkli dəyiş")).toBeNull();
    });

    it.each<[string, () => void]>([
      ["Escape", () => fireEvent.keyDown(document.activeElement!, { key: "Escape" })],
      ["a click elsewhere", () => fireEvent.pointerDown(document.body)],
      ["a second click", () => fireEvent.click(menuButton()!)],
      ["moving on with Tab", () => act(() => screen.getByText("Çıxış").focus())],
    ])("closes with %s", async (_name, close) => {
      await openProfile("/old.png");
      menuButton()!.focus();
      fireEvent.click(menuButton()!);
      act(() => choice("Şəkli sil")!.focus());

      close();

      expect(choice("Şəkli sil")).toBeNull();
      expect(menuButton()!.getAttribute("aria-expanded")).toBe("false");
    });

    it("stays in the page while closed, so it can fade out", async () => {
      await openProfile("/old.png");
      fireEvent.click(menuButton()!);
      const menu = choice("Şəkli sil")!.parentElement!;
      expect(menu.hidden).toBe(false);

      fireEvent.click(menuButton()!);

      expect(menu.isConnected).toBe(true);
      expect(menu.hidden).toBe(true);
    });

    it("gives the focus back to its button after Escape", async () => {
      await openProfile("/old.png");
      fireEvent.click(menuButton()!);
      act(() => choice("Şəkli sil")!.focus());

      fireEvent.keyDown(choice("Şəkli sil")!, { key: "Escape" });

      expect(document.activeElement).toBe(menuButton());
    });

    it("brings back the first letter of the name, also after a reload", async () => {
      const sent = await openProfile("/old.png");

      fireEvent.click(menuButton()!);
      fireEvent.click(choice("Şəkli sil")!);
      fireEvent.click(await screen.findByText("Bəli, sil"));

      await waitFor(() => expect(screen.queryByAltText("Profil şəkli")).toBeNull());
      expect(sent).toEqual(["DELETE /api/auth/profile/avatar"]);
      expect(screen.getByText("A")).toBeTruthy();
      expect(menuButton()).toBeNull();
      expect(savedUser()).toEqual({ ...user, avatar: "" });
      // The camera button stays and works again.
      expect(field("Profil şəklini dəyiş").disabled).toBe(false);
    });

    it("sends nothing when the question is refused", async () => {
      const sent = await openProfile("/old.png");

      fireEvent.click(menuButton()!);
      fireEvent.click(choice("Şəkli sil")!);
      fireEvent.click(await screen.findByText("Xeyr"));

      await waitFor(() => expect(document.querySelector(".swal2-container")).toBeNull());
      expect(sent).toEqual([]);
      expect(screen.getByAltText("Profil şəkli")).toBeTruthy();
    });

    it("keeps the picture and says why when it fails", async () => {
      await openProfile("/old.png", 500);

      fireEvent.click(menuButton()!);
      fireEvent.click(choice("Şəkli sil")!);
      fireEvent.click(await screen.findByText("Bəli, sil"));

      expect(await screen.findByText("Server xətası")).toBeTruthy();
      expect(screen.getByAltText("Profil şəkli").getAttribute("src")).toBe("/old.png");
      expect(savedUser().avatar).toBe("/old.png");
      expect(menuButton()).toHaveProperty("disabled", false);
    });
  });

  it("can be the same file again, which needs an empty file field", async () => {
    localStorage.setItem("userInfo", JSON.stringify(user));
    const { default: API } = await import("@/api/axios");
    API.defaults.adapter = async (config) => ({
      data: [],
      status: 200,
      statusText: "OK",
      headers: {},
      config,
    });
    const { ProfilePage } = await import("@/pages/public/Profile/ProfilePage");
    await open(ProfilePage, "/profile");

    const input = field("Profil şəklini dəyiş");
    const setValue = vi.spyOn(input, "value", "set");
    fireEvent.change(input, { target: { files: [new File(["x"], "a.png")] } });

    await waitFor(() => expect(setValue).toHaveBeenCalledWith(""));
  });
});
