const DEFAULT_WEBLLM_MODEL_ID = "Qwen3.5-4B-q4f16_1-MLC";

/**
 * WebLLM summaries are deliberately opt-in. Any value other than the literal
 * string "true" keeps the feature disabled, including an unset environment
 * variable.
 */
export const WEBLLM_SUMMARIES_ENABLED =
  process.env.NEXT_PUBLIC_ENABLE_WEBLLM_SUMMARIES === "true";

/**
 * The preferred model. It can be replaced by a compatible WebLLM model at
 * build time.
 */
export const WEBLLM_MODEL_ID =
  process.env.NEXT_PUBLIC_WEBLLM_MODEL_ID?.trim() || DEFAULT_WEBLLM_MODEL_ID;

/**
 * A small model used when the visitor's device lacks the memory or storage
 * for the preferred one, or when the preferred one fails to load.
 */
export const WEBLLM_FALLBACK_MODEL_ID = "Qwen2.5-1.5B-Instruct-q4f16_1-MLC";
