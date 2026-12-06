/** Starting an audit gives up after 10 s, so an unreachable server is reported
 *  quickly instead of after the browser's own ~20 s connection timeout. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ApiService, AUDIT_START_TIMEOUT_MS } from "@/services/api";

const params = { url: "https://example.com", max_pages: 10, max_depth: 1 } as never;

beforeEach(() => vi.useFakeTimers());
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("ApiService.runAudit", () => {
  it("gives up after 10 seconds with a TimeoutError", async () => {
    // A fetch that never answers, but honours its abort signal.
    vi.stubGlobal("fetch", vi.fn((_url: string, init: RequestInit) => new Promise((_, reject) => {
      init.signal?.addEventListener("abort", () => reject(init.signal?.reason));
    })));
    const pending = ApiService.runAudit(params);
    const outcome = expect(pending).rejects.toMatchObject({ name: "TimeoutError" });
    await vi.advanceTimersByTimeAsync(AUDIT_START_TIMEOUT_MS - 1);
    let settled = false; pending.catch(() => { settled = true; });
    await Promise.resolve(); expect(settled).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await outcome;
    expect(AUDIT_START_TIMEOUT_MS).toBe(10_000);
  });

  it("leaves a normal answer alone", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ status: "started", session_id: "s1" }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(ApiService.runAudit(params)).resolves.toEqual({ status: "started", session_id: "s1" });
    expect(vi.getTimerCount()).toBe(0);            // the timeout was cleared
  });
});
