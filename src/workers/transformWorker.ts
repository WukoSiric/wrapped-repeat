import type { ResultRequest } from "../types/WorkerMessage";

self.onmessage = (event: MessageEvent<ResultRequest>) => {
  const { requestId, code, globalVariables, streamingHistory } = event.data;

  let transform: (global: unknown, streamingHistory: unknown[]) => unknown;

  try {
    transform = new Function(
      "global",
      "streamingHistory",
      `
        "use strict";
        ${code}
      `,
    ) as typeof transform;
  } catch (error: unknown) {
    self.postMessage({
      requestId,
      isValid: false,
      error: error instanceof Error ? error.message : "Code validation failed",
    });
    return;
  }

  try {
    let result = transform(globalVariables, streamingHistory);

    if (Array.isArray(result)) {
      result = result.slice(0, 50);
    }

    self.postMessage({
      requestId,
      result,
      isValid: true,
    });
  } catch (error: unknown) {
    self.postMessage({
      requestId,
      isValid: true,
      error: error instanceof Error ? error.message : "Code execution failed",
    });
  }
};
