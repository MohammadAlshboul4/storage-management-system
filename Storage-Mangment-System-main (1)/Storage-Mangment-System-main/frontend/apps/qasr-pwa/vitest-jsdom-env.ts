import type { Environment } from "vitest/environments";
import { builtinEnvironments } from "vitest/environments";

const jsdomWithNodeAbort: Environment = {
  name: "jsdom-node-abort",
  transformMode: "web",
  async setup(global, options) {
    const nodeAbortController = global.AbortController;
    const nodeAbortSignal = global.AbortSignal;
    const result = await builtinEnvironments.jsdom.setup(global, options);
    // Preserve Node's native AbortController/AbortSignal so Node 24+/26+ undici RequestInit
    // and MSW interceptors accept signals created inside jsdom tests.
    global.AbortController = nodeAbortController;
    global.AbortSignal = nodeAbortSignal;
    return result;
  },
};

export default jsdomWithNodeAbort;
