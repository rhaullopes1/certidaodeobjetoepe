import { createContext, runInContext } from "node:vm";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GOOGLE_ADS_BOOTSTRAP } from "./google-ads-loading";
import { sendGoogleAdsConversion, trackBeginCheckout, trackPageView } from "./analytics";

function setup(readyState = "loading", idle = true) {
  const timers: (() => void)[] = [];
  const idleTasks: (() => void)[] = [];
  const listeners: Record<string, () => void> = {};
  const tags: Record<string, unknown>[] = [];
  const storage = new Map<string, string>();
  const context = createContext({
    document: {
      readyState,
      getElementById: () => tags[0],
      createElement: () => ({}),
      head: { appendChild: (tag: Record<string, unknown>) => tags.push(tag) },
    },
    setTimeout: (fn: () => void) => timers.push(fn),
    addEventListener: (name: string, fn: () => void) => { listeners[name] = fn; },
    sessionStorage: { getItem: (key: string) => storage.get(key), setItem: (key: string, value: string) => storage.set(key, value) },
    localStorage: { getItem: (key: string) => storage.get(key), setItem: (key: string, value: string) => storage.set(key, value) },
  });
  context.window = context;
  if (idle) context.requestIdleCallback = (fn: () => void) => idleTasks.push(fn);
  runInContext(GOOGLE_ADS_BOOTSTRAP, context);
  vi.stubGlobal("window", context);
  return { context, timers, idleTasks, listeners, tags };
}

afterEach(() => vi.unstubAllGlobals());

describe("Google Ads deferred download", () => {
  it("keeps early navigation and a paid event once in the queue before download", () => {
    const { context, listeners, timers, idleTasks, tags } = setup();
    trackPageView("/");
    trackPageView("/solicitar");
    trackBeginCheckout();
    sendGoogleAdsConversion("TEST-INP", 24780);
    sendGoogleAdsConversion("TEST-INP", 24780);
    const queued = () => (context.dataLayer as ArrayLike<unknown>[]).map((entry) => Array.from(entry));
    expect(tags).toHaveLength(0);
    expect(queued().filter((event) => event[1] === "page_view")).toHaveLength(2);
    expect(queued().filter((event) => event[1] === "begin_checkout")).toHaveLength(1);
    expect(queued().filter((event) => event[1] === "conversion")).toEqual([
      ["event", "conversion", { send_to: "AW-18411209847/KbQeCJ2cn4MdEPeIk8tE", transaction_id: "TEST-INP", value: 247.8, currency: "BRL" }],
    ]);
    listeners.load();
    expect(tags).toHaveLength(0);
    timers.shift()!();
    expect(tags).toHaveLength(0);
    const before = queued();
    idleTasks.shift()!();
    expect(tags).toHaveLength(1);
    // Model Google's consumption of the already-populated queue, not provider receipt.
    const consumed = queued();
    context.dataLayer = [];
    expect(consumed).toEqual(before);
    expect(consumed.filter((event) => event[1] === "conversion")).toHaveLength(1);
  });

  it.each([true, false])("loads once when the page is already loaded (idle=%s)", (idle) => {
    const { context, timers, idleTasks, tags } = setup("complete", idle);
    runInContext(GOOGLE_ADS_BOOTSTRAP, context);
    expect(timers).toHaveLength(1);
    expect(context.dataLayer).toHaveLength(2);
    timers.shift()!();
    (idle ? idleTasks : timers).shift()!();
    expect(tags).toEqual([{ id: "certidao-google-ads", async: true, src: "https://www.googletagmanager.com/gtag/js?id=AW-18411209847" }]);
  });
});