import { afterEach, describe, expect, it, vi } from "vitest";
import {
  FEEDBACK_API_BASE_URL,
  installMockFeedbackTransport,
  parseFeedbackWidgetMode,
} from "./feedback-widget";

describe("parseFeedbackWidgetMode", () => {
  it.each(["prod", "mock", "off"] as const)("returns %s when given exactly %s", (mode) => {
    expect(parseFeedbackWidgetMode(mode)).toBe(mode);
  });

  it.each([undefined, "", "enabled", "PROD"])("falls back to off for %j", (value) => {
    expect(parseFeedbackWidgetMode(value)).toBe("off");
  });
});

describe("installMockFeedbackTransport", () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it.each(["rating", "comment", "email"])(
    "resolves %s requests without hitting the network",
    async (endpoint) => {
      const realFetch = vi.fn();
      globalThis.fetch = realFetch;
      installMockFeedbackTransport();

      const response = await fetch(`${FEEDBACK_API_BASE_URL}/${endpoint}`, { method: "POST" });

      expect(realFetch).not.toHaveBeenCalled();
      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toEqual({ message: "Success", feedbackId: 1 });
    },
  );

  it("accepts Request and URL inputs", async () => {
    const realFetch = vi.fn();
    globalThis.fetch = realFetch;
    installMockFeedbackTransport();

    await fetch(new Request(`${FEEDBACK_API_BASE_URL}/rating`));
    await fetch(new URL(`${FEEDBACK_API_BASE_URL}/rating`));

    expect(realFetch).not.toHaveBeenCalled();
  });

  it("passes unrelated requests through to the original fetch", async () => {
    const realFetch = vi.fn().mockResolvedValue(new Response("ok"));
    globalThis.fetch = realFetch;
    installMockFeedbackTransport();

    await fetch("https://example.com/data");

    expect(realFetch).toHaveBeenCalledTimes(1);
  });

  it("restores the original fetch on teardown without double-wrapping", () => {
    const realFetch = vi.fn();
    globalThis.fetch = realFetch;

    const firstTeardown = installMockFeedbackTransport();
    const secondTeardown = installMockFeedbackTransport();
    secondTeardown();
    firstTeardown();

    expect(globalThis.fetch).toBe(realFetch);
  });
});
