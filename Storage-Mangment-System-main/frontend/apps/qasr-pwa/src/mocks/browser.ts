import { setupWorker } from "msw/browser";
import { createM1ContractHandlers } from "./handlers";

export function startMockWorker(apiBaseUrl?: string) {
  const worker = setupWorker(...createM1ContractHandlers(apiBaseUrl));
  return worker.start();
}
