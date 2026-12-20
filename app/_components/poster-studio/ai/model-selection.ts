/**
 * Pure helpers that decide which WebLLM model a visitor's device should load.
 * Kept free of browser APIs so the decisions can be unit tested.
 */

export type DeviceProfile = {
  /** Whether the WebGPU adapter offers the `shader-f16` feature. */
  supportsF16: boolean;
  /** Free origin storage in MB, or null when the browser does not say. */
  freeStorageMB: number | null;
  /** Approximate RAM in GB (`navigator.deviceMemory`), or null if unknown. */
  deviceMemoryGB: number | null;
};

export type ModelCandidate = {
  id: string;
  /** Already downloaded into the browser cache by an earlier visit. */
  cached: boolean;
  /** Approximate memory/storage need in MB, or null if unknown. */
  sizeMB: number | null;
};

/** Models above this size need a device that reports plenty of RAM. */
const LARGE_MODEL_MB = 2_500;
const LARGE_MODEL_MIN_MEMORY_GB = 8;
/** Leave headroom: the browser also keeps WASM, tokenizer and other caches. */
const STORAGE_HEADROOM = 1.2;

/**
 * Models compiled for 16-bit floats fail on GPUs and browsers without the
 * `shader-f16` feature; their 32-bit variant runs everywhere WebGPU does.
 */
export function toSupportedPrecision(
  modelId: string,
  supportsF16: boolean,
): string {
  return supportsF16 ? modelId : modelId.replace("q4f16_1", "q4f32_1");
}

/** Preferred model first, then the fallback, without duplicates. */
export function modelCandidateIds(
  preferredId: string,
  fallbackId: string,
  supportsF16: boolean,
): string[] {
  const ids = [preferredId, fallbackId].map((id) =>
    toSupportedPrecision(id, supportsF16),
  );
  return [...new Set(ids)];
}

/**
 * Whether a model is worth attempting on this device. A cached model always
 * is: its download already succeeded once. Unknown values never exclude a
 * model, since a failed attempt still falls through to the next candidate.
 */
export function fitsDevice(
  candidate: ModelCandidate,
  device: DeviceProfile,
): boolean {
  if (candidate.cached || candidate.sizeMB === null) return true;

  const hasStorage =
    device.freeStorageMB === null ||
    device.freeStorageMB >= candidate.sizeMB * STORAGE_HEADROOM;
  const hasMemory =
    candidate.sizeMB < LARGE_MODEL_MB ||
    device.deviceMemoryGB === null ||
    device.deviceMemoryGB >= LARGE_MODEL_MIN_MEMORY_GB;

  return hasStorage && hasMemory;
}

/**
 * The candidates to try, in order. The last candidate is always kept so a
 * device that fits nothing by our estimates still gets one honest attempt.
 */
export function selectModelCandidates(
  candidates: ModelCandidate[],
  device: DeviceProfile,
): ModelCandidate[] {
  const fitting = candidates.filter((candidate) =>
    fitsDevice(candidate, device),
  );
  const last = candidates.at(-1);
  if (fitting.length === 0 && last) return [last];
  return fitting;
}

/**
 * Qwen3-family models (Qwen3, Qwen3.5, …) think before answering unless told
 * not to. WebLLM disables it by injecting an empty <think> block, which would
 * only confuse models without a thinking mode, so the flag is sent to these
 * models alone.
 */
export function hasThinkingMode(modelId: string): boolean {
  return /^Qwen3/i.test(modelId);
}
