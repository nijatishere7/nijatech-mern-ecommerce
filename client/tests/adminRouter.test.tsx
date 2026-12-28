import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import { expect, it, vi } from "vitest";

// Only the guard is under test, so the real layout and its API calls stay out.
vi.mock("@/components/layouts/AdminLayout/AdminLayout", () => ({
  AdminLayout: () => <p>admin area</p>,
}));

const Login = () => <p>login, then {useLocation().state.from}</p>;

const openAdmin = async (user: object | null) => {
  if (user) {
    localStorage.setItem("userInfo", JSON.stringify(user));
  }
  const { store } = await import("@/redux/store");
  const { AdminRouter } = await import("@/routes/AdminRouter");

  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/admin/orders?search=ab"]}>
        <Routes>
          <Route path="/" element={<p>home page</p>} />
          <Route path="/auth" element={<Login />} />
          <Route path="/admin/*" element={<AdminRouter />} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
};

it.each([
  ["a guest", null, "login, then /admin/orders?search=ab"],
  ["a normal user", { _id: "u1", role: "user" }, "home page"],
  ["an admin", { _id: "u2", role: "admin" }, "admin area"],
])("sends %s to the right page", async (_who, user, expected) => {
  await openAdmin(user);

  expect(screen.getByText(expected)).toBeTruthy();
});
