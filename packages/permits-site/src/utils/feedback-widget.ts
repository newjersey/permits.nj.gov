/**
 * Supports the statewide NJ feedback widget (`@newjersey/feedback-widget`).
 *
 * The widget's submission endpoint is hardcoded inside the published bundle
 * with no override, so the only way to keep non-production feedback out of the
 * shared dataset is to stub `fetch` in the browser.
 */

/**
 * Hardcoded inside the published widget bundle as `API_URL`; mirrored here so
 * the mock transport can recognize which requests to intercept.
 */
export const FEEDBACK_API_BASE_URL = "https://innovation.nj.gov/app/feedback/dev";

/**
 * - `prod` renders the widget and lets it submit for real.
 * - `mock` renders the widget but stubs its network calls.
 * - `off` does not render the widget or load its bundle.
 */
export type FeedbackWidgetMode = "prod" | "mock" | "off";

const RECOGNIZED_MODES: readonly string[] = ["prod", "mock", "off"] satisfies FeedbackWidgetMode[];

/**
 * Unset and unrecognized values fall back to `off` so a misconfigured
 * environment fails closed rather than submitting real feedback by accident.
 */
export const parseFeedbackWidgetMode = (value: string | undefined): FeedbackWidgetMode => {
  return value !== undefined && RECOGNIZED_MODES.includes(value)
    ? (value as FeedbackWidgetMode)
    : "off";
};

const MOCK_SUCCESS_BODY = { message: "Success", feedbackId: 1 };

/** Marks a patched `fetch` so repeated installs do not stack interceptors. */
const MOCK_TRANSPORT_FLAG = "__njFeedbackMockTransport";

type TaggedFetch = typeof fetch & { [MOCK_TRANSPORT_FLAG]?: true };

const resolveRequestUrl = (input: RequestInfo | URL): string => {
  if (typeof input === "string") {
    return input;
  }

  return input instanceof URL ? input.href : input.url;
};

/**
 * Answers feedback API requests with a canned success response. Requests to
 * any other URL pass through untouched. Returns a function that restores the
 * original `fetch`.
 */
export const installMockFeedbackTransport = (): (() => void) => {
  const originalFetch = globalThis.fetch as TaggedFetch;

  if (originalFetch[MOCK_TRANSPORT_FLAG] === true) {
    return () => {};
  }

  const mockFetch: TaggedFetch = async (input, init) => {
    if (resolveRequestUrl(input).startsWith(FEEDBACK_API_BASE_URL)) {
      return new Response(JSON.stringify(MOCK_SUCCESS_BODY), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    return originalFetch(input, init);
  };

  mockFetch[MOCK_TRANSPORT_FLAG] = true;
  globalThis.fetch = mockFetch;

  return () => {
    globalThis.fetch = originalFetch;
  };
};
