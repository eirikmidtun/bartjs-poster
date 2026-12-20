import { describe, expect, it } from "vitest";
import {
  fitsDevice,
  hasThinkingMode,
  modelCandidateIds,
  selectModelCandidates,
  type DeviceProfile,
} from "./model-selection";

const LARGE = "Qwen3.5-4B-q4f16_1-MLC";
const SMALL = "Qwen2.5-1.5B-Instruct-q4f16_1-MLC";

const roomyDevice: DeviceProfile = {
  supportsF16: true,
  freeStorageMB: 50_000,
  deviceMemoryGB: 8,
};

describe("modelCandidateIds", () => {
  it("keeps f16 models when the GPU supports them", () => {
    expect(modelCandidateIds(LARGE, SMALL, true)).toEqual([LARGE, SMALL]);
  });

  it("switches to f32 variants without shader-f16", () => {
    expect(modelCandidateIds(LARGE, SMALL, false)).toEqual([
      "Qwen3.5-4B-q4f32_1-MLC",
      "Qwen2.5-1.5B-Instruct-q4f32_1-MLC",
    ]);
  });

  it("does not repeat a preferred model that is also the fallback", () => {
    expect(modelCandidateIds(SMALL, SMALL, true)).toEqual([SMALL]);
  });
});

describe("fitsDevice", () => {
  const large = { id: LARGE, cached: false, sizeMB: 3_868 };

  it("accepts a large model on a roomy device", () => {
    expect(fitsDevice(large, roomyDevice)).toBe(true);
  });

  it("rejects a download that does not fit in storage", () => {
    expect(fitsDevice(large, { ...roomyDevice, freeStorageMB: 2_000 })).toBe(
      false,
    );
  });

  it("rejects a large model on a device with little memory", () => {
    expect(fitsDevice(large, { ...roomyDevice, deviceMemoryGB: 4 })).toBe(
      false,
    );
  });

  it("always accepts a model that is already cached", () => {
    expect(
      fitsDevice(
        { ...large, cached: true },
        { supportsF16: true, freeStorageMB: 0, deviceMemoryGB: 2 },
      ),
    ).toBe(true);
  });

  it("does not exclude models when the browser reports nothing", () => {
    expect(
      fitsDevice(large, {
        supportsF16: true,
        freeStorageMB: null,
        deviceMemoryGB: null,
      }),
    ).toBe(true);
  });
});

describe("selectModelCandidates", () => {
  const candidates = [
    { id: LARGE, cached: false, sizeMB: 3_868 },
    { id: SMALL, cached: false, sizeMB: 1_630 },
  ];

  it("skips the large model on a small device", () => {
    expect(
      selectModelCandidates(candidates, { ...roomyDevice, deviceMemoryGB: 4 }),
    ).toEqual([candidates[1]]);
  });

  it("still tries the fallback when nothing seems to fit", () => {
    expect(
      selectModelCandidates(candidates, { ...roomyDevice, freeStorageMB: 100 }),
    ).toEqual([candidates[1]]);
  });
});

describe("hasThinkingMode", () => {
  it("is true only for Qwen3-family models", () => {
    expect(hasThinkingMode(LARGE)).toBe(true);
    expect(hasThinkingMode("Qwen3-4B-q4f16_1-MLC")).toBe(true);
    expect(hasThinkingMode(SMALL)).toBe(false);
    expect(hasThinkingMode("gemma3-1b-it-q4f16_1-MLC")).toBe(false);
  });
});
