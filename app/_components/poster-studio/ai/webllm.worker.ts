import { WebWorkerMLCEngineHandler } from "@mlc-ai/web-llm";

// Keep the handler at module scope so it can register and serve messages as
// soon as the browser starts this worker.
const handler = new WebWorkerMLCEngineHandler();

self.onmessage = (message: MessageEvent) => {
  handler.onmessage(message);
};

