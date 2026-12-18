import { Link, MemoryRouter, Route, Routes } from "react-router";
// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import {
  showFlashNotification,
  useFlashNotificationStore,
} from "./flashNotificationStore";

import App from "@/app/App";
import { FlashNotication } from "./FlashNotication";
import styles from "./FlashNotication.module.css";
import userEvent from "@testing-library/user-event";

vi.mock("@/shared/components/Header/Header", () => ({
  default: () => <header>Header</header>,
}));
vi.mock("@/shared/components/Footer/Footer", () => ({
  default: () => <footer>Footer</footer>,
}));
vi.mock("react-router", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react-router")>()),
  useNavigation: () => ({ state: "idle" }),
}));

afterEach(() => {
  cleanup();
  useFlashNotificationStore.setState({ notifications: [] });
  vi.useRealTimers();
});

it("stacks notifications and dismisses the selected message", async () => {
  const user = userEvent.setup();
  render(<FlashNotication />);

  act(() => {
    showFlashNotification({ message: "Added to cart.", variant: "success" });
    showFlashNotification({ message: "Could not save.", variant: "error" });
  });

  expect(screen.getByRole("status").textContent).toBe("Added to cart.");
  expect(screen.getByRole("alert").textContent).toBe("Could not save.");
  expect(screen.getByRole("status").parentElement?.className).toContain(
    styles.success,
  );
  expect(screen.getByRole("alert").parentElement?.className).toContain(
    styles.error,
  );
  const alert = screen.getByRole("alert").parentElement;
  expect(alert).not.toBeNull();
  await user.click(
    within(alert!).getByRole("button", { name: "Dismiss notification" }),
  );
  expect(screen.queryByRole("alert")).toBeNull();
  expect(screen.getByRole("status").textContent).toBe("Added to cart.");
  await user.click(
    screen.getByRole("button", { name: "Dismiss notification" }),
  );
  expect(screen.queryByRole("status")).toBeNull();
  expect(
    screen.queryByRole("button", { name: "Dismiss notification" }),
  ).toBeNull();
});

it("uses the info variant by default", () => {
  render(<FlashNotication />);
  act(() => showFlashNotification({ message: "An update" }));

  expect(screen.getByRole("status").textContent).toBe("An update");
  expect(screen.getByRole("status").parentElement?.className).toContain(
    styles.info,
  );
});

it("automatically dismisses each notification three seconds after it is shown", () => {
  vi.useFakeTimers();
  render(<FlashNotication />);
  act(() => showFlashNotification({ message: "First" }));
  act(() => vi.advanceTimersByTime(1000));
  act(() => showFlashNotification({ message: "Second" }));
  expect(
    screen.getAllByRole("status").map((status) => status.textContent),
  ).toEqual(["Second", "First"]);

  act(() => vi.advanceTimersByTime(1749));
  expect(screen.getAllByRole("status")).toHaveLength(2);
  const firstSlot = screen
    .getByText("First")
    .closest(`.${styles.notificationSlot}`);
  const secondSlot = screen
    .getByText("Second")
    .closest(`.${styles.notificationSlot}`);
  expect(firstSlot?.className).not.toContain(styles.exiting);
  act(() => vi.advanceTimersByTime(1));
  expect(firstSlot?.className).toContain(styles.exiting);
  expect(secondSlot?.className).not.toContain(styles.exiting);
  act(() => vi.advanceTimersByTime(249));
  expect(screen.getByText("First")).toBeTruthy();
  act(() => vi.advanceTimersByTime(1));
  expect(screen.queryByText("First")).toBeNull();
  expect(screen.getByText("Second")).toBeTruthy();
  act(() => vi.advanceTimersByTime(1000));
  expect(screen.queryByText("Second")).toBeNull();
});

it("cleans up a manually dismissed notification's timer", () => {
  vi.useFakeTimers();
  render(<FlashNotication />);
  act(() => showFlashNotification({ message: "First" }));
  act(() => vi.advanceTimersByTime(1000));
  act(() => showFlashNotification({ message: "Second" }));
  const first = screen.getByText("First").parentElement;
  expect(first).not.toBeNull();
  fireEvent.click(
    within(first!).getByRole("button", { name: "Dismiss notification" }),
  );
  act(() => vi.advanceTimersByTime(2000));
  expect(screen.getByText("Second")).toBeTruthy();
  act(() => vi.advanceTimersByTime(1000));
  expect(screen.queryByText("Second")).toBeNull();
});

it("renders in the app and stays visible across navigation", async () => {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route path="/" element={<App />}>
          <Route index element={<Link to="/next">Next page</Link>} />
          <Route path="next" element={<h1>Next page</h1>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );

  act(() => showFlashNotification({ message: "Saved", variant: "warning" }));
  expect(screen.getByRole("status").textContent).toBe("Saved");
  await user.click(
    within(screen.getByRole("main")).getByRole("link", { name: "Next page" }),
  );
  expect(screen.getByRole("heading", { name: "Next page" })).toBeTruthy();
  expect(screen.getByRole("status").textContent).toBe("Saved");
  expect(screen.getByRole("status").parentElement?.className).toContain(
    styles.warning,
  );
  await user.click(
    screen.getByRole("button", { name: "Dismiss notification" }),
  );
  expect(screen.queryByRole("status")).toBeNull();
});
