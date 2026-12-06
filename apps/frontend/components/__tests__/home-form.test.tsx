/** The audit form: checks the address in the browser, and says so when the server can't be reached. */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import LandingPage from "@/app/(audit)/(home)/page";
import { ApiService } from "@/services/api";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@/lib/audit-context", () => ({
  useAudit: () => ({ startNewAudit: vi.fn(), setError: vi.fn(), isLoading: false, error: null }),
}));

beforeEach(() => {
  vi.restoreAllMocks();
  push.mockClear();
  Element.prototype.scrollIntoView = vi.fn();
});

const field = () => screen.getByLabelText("Target URL");
const start = () => screen.getByRole("button", { name: /start seo audit/i });

describe("audit form", () => {
  it("adds https:// and sends a clean address", async () => {
    const run = vi.spyOn(ApiService, "runAudit").mockResolvedValue({ status: "started", session_id: "s1" });
    render(<LandingPage />);
    await userEvent.type(field(), "example.com");
    await userEvent.click(start());
    await waitFor(() => expect(run).toHaveBeenCalled());
    expect(run.mock.calls[0][0].url).toBe("https://example.com");
    expect(push).toHaveBeenCalledWith("/dashboard");
  });

  it("rejects something that isn't a web address, without calling the server", async () => {
    const run = vi.spyOn(ApiService, "runAudit");
    render(<LandingPage />);
    await userEvent.type(field(), "not a url");
    await userEvent.click(start());
    expect(screen.getByText(/enter a valid web address/i)).toBeInTheDocument();
    expect(run).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(field());
  });

  it("brings an empty field into view and puts the cursor in it", async () => {
    render(<LandingPage />);
    await userEvent.click(start());
    expect(screen.getByText(/please enter a url to audit/i)).toBeInTheDocument();
    expect(document.activeElement).toBe(field());
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  });

  it("says so when the server can't be reached, with a Retry that tries again", async () => {
    const run = vi.spyOn(ApiService, "runAudit").mockRejectedValue(new TypeError("Failed to fetch"));
    render(<LandingPage />);
    await userEvent.type(field(), "example.com");
    await userEvent.click(start());
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/can't reach the server/i);
    await userEvent.click(screen.getByRole("button", { name: /retry/i }));
    await waitFor(() => expect(run).toHaveBeenCalledTimes(2));
  });

  it("shows the server's own message when it refuses the audit", async () => {
    vi.spyOn(ApiService, "runAudit").mockRejectedValue(new Error("max_pages must be at most 5000"));
    render(<LandingPage />);
    await userEvent.type(field(), "example.com");
    await userEvent.click(start());
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/couldn't start the audit/i);
    expect(alert).toHaveTextContent("max_pages must be at most 5000");
  });

  it("treats a start request that timed out as an unreachable server", async () => {
    vi.spyOn(ApiService, "runAudit").mockRejectedValue(new DOMException("no answer", "TimeoutError"));
    render(<LandingPage />);
    await userEvent.type(field(), "example.com");
    await userEvent.click(start());
    expect(await screen.findByRole("alert")).toHaveTextContent(/can't reach the server/i);
  });
});
