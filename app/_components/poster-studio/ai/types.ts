export type SummaryProgress = {
  phase: "downloading-model" | "loading-model" | "summarizing";
  text: string;
  /** Model-loading progress as a value between 0 and 1. */
  progress?: number;
};

/**
 * A summary could not be produced for a reason the visitor should be told
 * about, such as a browser without WebGPU. The message is shown as is.
 */
export class SummaryUnavailableError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "SummaryUnavailableError";
  }
}
