import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router";
import { expect, it, vi } from "vitest";

// Only the guard is under test, so the real layout and its API calls stay out.
vi.mock("@/components/layouts/AdminLayout/AdminLayout", () => ({
  AdminLayout: () => <p>admin area</p>,
}));

const openAdmin = async (user) => {
  if (user) {
    localStorage.setItem("userInfo", JSON.stringify(user));
    localStorage.setItem("token", "t");
  }
  const { store } = await import("@/redux/store");
  const { AdminRouter } = await import("@/routes/AdminRouter");

  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/admin"]}>
        <Routes>
          <Route path="/" element={<p>home page</p>} />
          <Route path="/admin/*" element={<AdminRouter />} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
};

it.each([
  ["a guest", null, "home page"],
  ["a normal user", { _id: "u1", role: "user" }, "home page"],
  ["an admin", { _id: "u2", role: "admin" }, "admin area"],
])("sends %s to the right page", async (_who, user, expected) => {
  await openAdmin(user);

  expect(screen.getByText(expected)).toBeTruthy();
});
