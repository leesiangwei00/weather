import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";

const johor = {
  name: "Johor Bahru",
  dt: 1615878900,
  timezone: 28800,
  weather: [{ main: "Clouds" }],
  main: { temp: 30.2, temp_min: 30, temp_max: 33, humidity: 58 },
  sys: { country: "MY" },
};

const okResponse = (body: unknown) => ({ ok: true, status: 200, json: async () => body });
const errorResponse = (status: number) => ({
  ok: false,
  status,
  json: async () => ({ message: "error" }),
});

beforeEach(() => {
  vi.stubEnv("VITE_OPENWEATHER_API_KEY", "test-key");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

async function search(query: string) {
  const user = userEvent.setup();
  await user.type(screen.getByRole("textbox"), query);
  await user.click(screen.getByRole("button", { name: "Search" }));
  return user;
}

describe("App", () => {
  it("starts with a placeholder card and an empty history", () => {
    vi.stubGlobal("fetch", vi.fn());
    render(<App />);

    expect(screen.getByRole("heading", { name: "Today's Weather", level: 1 })).toBeInTheDocument();
    expect(screen.getByText(/search for a city/i)).toBeInTheDocument();
    expect(screen.getByText("No Record")).toBeInTheDocument();
  });

  it("requires a city and does not call the API", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<App />);

    await userEvent.setup().click(screen.getByRole("button", { name: "Search" }));

    expect(screen.getByText("Please enter a city name.")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("shows weather and records the search on success", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(okResponse(johor)));
    render(<App />);

    await search("Johor, MY");

    const card = within(await screen.findByRole("article"));
    expect(card.getByText("30°")).toBeInTheDocument();
    expect(card.getByText("H: 33°")).toBeInTheDocument();
    expect(card.getByText("L: 30°")).toBeInTheDocument();
    expect(card.getByText("Johor Bahru, MY")).toBeInTheDocument();
    expect(card.getByText("Clouds")).toBeInTheDocument();
    expect(card.getByText("Humidity: 58%")).toBeInTheDocument();
    expect(card.getByText("16-03-2021 03:15pm")).toBeInTheDocument();

    expect(within(screen.getByRole("list")).getByText("Johor Bahru, MY")).toBeInTheDocument();
  });

  it("passes both city and country to the API", async () => {
    const fetchMock = vi.fn().mockResolvedValue(okResponse(johor));
    vi.stubGlobal("fetch", fetchMock);
    render(<App />);

    await search("Johor, MY");
    await screen.findByRole("article");

    expect(fetchMock.mock.calls[0][0]).toContain("q=Johor%2CMY");
  });

  it("shows an error and adds no history entry for a not-found city", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(errorResponse(404)));
    render(<App />);

    await search("xxx");

    expect(await screen.findByRole("alert")).toHaveTextContent(/not found/i);
    expect(screen.getByText("No Record")).toBeInTheDocument();
  });

  it("replaces a previous error when the next search succeeds", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(errorResponse(404))
      .mockResolvedValueOnce(okResponse(johor));
    vi.stubGlobal("fetch", fetchMock);
    render(<App />);

    const user = await search("xxx");
    await screen.findByRole("alert");

    await user.clear(screen.getByRole("textbox"));
    await user.type(screen.getByRole("textbox"), "Johor, MY");
    await user.click(screen.getByRole("button", { name: "Search" }));

    expect(await screen.findByText("30°")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("shows a loading skeleton and disables Search while the request is in flight", async () => {
    let resolve: (value: unknown) => void = () => {};
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation(() => new Promise((r) => (resolve = r))),
    );
    render(<App />);

    await search("Johor");

    expect(await screen.findByRole("status", { name: "Loading weather" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Search" })).toBeDisabled();

    resolve(okResponse(johor));
    expect(await screen.findByText("30°")).toBeInTheDocument();
  });

  it("re-runs the API call from a history entry", async () => {
    const fetchMock = vi.fn().mockResolvedValue(okResponse(johor));
    vi.stubGlobal("fetch", fetchMock);
    render(<App />);

    const user = await search("Johor, MY");
    await screen.findByRole("article");
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Search Johor Bahru, MY again" }));

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("deletes a history entry", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(okResponse(johor)));
    render(<App />);

    const user = await search("Johor, MY");
    await screen.findByRole("article");

    await user.click(screen.getByRole("button", { name: "Delete Johor Bahru, MY from history" }));

    expect(screen.getByText("No Record")).toBeInTheDocument();
  });

  it("toggles the color theme", async () => {
    vi.stubGlobal("fetch", vi.fn());
    render(<App />);
    const user = userEvent.setup();

    expect(document.documentElement).not.toHaveClass("dark");
    await user.click(screen.getByRole("button", { name: "Switch to dark theme" }));
    expect(document.documentElement).toHaveClass("dark");
  });

  it("keeps history across a remount (persistence)", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(okResponse(johor)));
    const { unmount } = render(<App />);

    await search("Johor, MY");
    await screen.findByRole("article");
    unmount();

    render(<App />);
    expect(within(screen.getByRole("list")).getByText("Johor Bahru, MY")).toBeInTheDocument();
  });
});
