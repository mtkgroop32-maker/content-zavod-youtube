import { describe, it, expect, vi, beforeEach } from "vitest";
import path from "path";

process.env.ELEVENLABS_API_KEY = "test-el-key";
process.env.OPENAI_API_KEY = "test-openai-key";

// ─── Hoisted mocks ─────────────────────────────────────────────────────────────

const { mockConvert, mockImagesGenerate, mockMkdirSync, mockWriteFileSync } =
  vi.hoisted(() => ({
    mockConvert: vi.fn(),
    mockImagesGenerate: vi.fn(),
    mockMkdirSync: vi.fn(),
    mockWriteFileSync: vi.fn(),
  }));

// Mock ElevenLabs — async generator for audio stream
vi.mock("@elevenlabs/elevenlabs-js", () => ({
  ElevenLabsClient: class {
    textToSpeech = { convert: mockConvert };
    constructor(_opts: unknown) {}
  },
}));

// Mock OpenAI
vi.mock("openai", () => ({
  default: class {
    images = { generate: mockImagesGenerate };
    constructor(_opts: unknown) {}
  },
}));

// Mock node:fs to avoid real file I/O
vi.mock("node:fs", () => ({
  default: {
    mkdirSync: mockMkdirSync,
    writeFileSync: mockWriteFileSync,
    existsSync: vi.fn().mockReturnValue(true),
  },
  mkdirSync: mockMkdirSync,
  writeFileSync: mockWriteFileSync,
  existsSync: vi.fn().mockReturnValue(true),
}));

// ─── Static imports ─────────────────────────────────────────────────────────────

import { generateAudio } from "@/pipeline/assets/tts";
import { generateImage } from "@/pipeline/assets/image-gen";
import { generateSceneAssets } from "@/pipeline/assets/index";

// ─── Helpers ────────────────────────────────────────────────────────────────────

async function* fakeAudioStream(): AsyncGenerator<Uint8Array> {
  yield new Uint8Array([0x49, 0x44, 0x33]); // ID3 header bytes
  yield new Uint8Array([0x00, 0x01, 0x02]);
}

const FAKE_B64_IMAGE = Buffer.from("fake-png-data").toString("base64");

// ─── Tests ──────────────────────────────────────────────────────────────────────

describe("TTS — generateAudio", () => {
  beforeEach(() => {
    mockConvert.mockReturnValue(fakeAudioStream());
    mockWriteFileSync.mockReset();
    mockMkdirSync.mockReset();
  });

  it("returns filePath ending in .mp3", async () => {
    const result = await generateAudio("Hello world.", "scene-1");
    expect(result.filePath).toMatch(/\.mp3$/);
  });

  it("filePath is inside public/assets/audio/", async () => {
    const result = await generateAudio("Hello world.", "scene-1");
    expect(result.filePath).toContain(path.join("public", "assets", "audio"));
  });

  it("durationMs is a positive number", async () => {
    const result = await generateAudio("Hello world, this is a test sentence.", "scene-1");
    expect(result.durationMs).toBeGreaterThan(0);
  });

  it("durationMs scales with word count (~125 wpm)", async () => {
    const shortText = "Hello world."; // 2 words
    const longText = "Hello world this is a much longer sentence with many more words in it."; // ~14 words
    const short = await generateAudio(shortText, "scene-a");
    const long = await generateAudio(longText, "scene-b");
    expect(long.durationMs).toBeGreaterThan(short.durationMs);
  });

  it("calls writeFileSync with a .mp3 path and a Buffer", async () => {
    await generateAudio("Hello world.", "scene-1");
    expect(mockWriteFileSync).toHaveBeenCalledOnce();
    const [writePath, writeData] = mockWriteFileSync.mock.calls[0];
    expect(writePath).toMatch(/\.mp3$/);
    expect(writeData).toBeInstanceOf(Buffer);
  });

  it("throws for empty text", async () => {
    await expect(generateAudio("", "scene-1")).rejects.toThrow();
  });
});

describe("Image Gen — generateImage", () => {
  beforeEach(() => {
    mockImagesGenerate.mockResolvedValue({
      data: [{ b64_json: FAKE_B64_IMAGE }],
    });
    mockWriteFileSync.mockReset();
    mockMkdirSync.mockReset();
  });

  it("returns filePath ending in .png", async () => {
    const result = await generateImage("A sunset over mountains.", "scene-1");
    expect(result.filePath).toMatch(/\.png$/);
  });

  it("filePath is inside public/assets/images/", async () => {
    const result = await generateImage("A sunset over mountains.", "scene-1");
    expect(result.filePath).toContain(path.join("public", "assets", "images"));
  });

  it("calls writeFileSync with a .png path and a Buffer", async () => {
    await generateImage("A sunset over mountains.", "scene-1");
    expect(mockWriteFileSync).toHaveBeenCalledOnce();
    const [writePath, writeData] = mockWriteFileSync.mock.calls[0];
    expect(writePath).toMatch(/\.png$/);
    expect(writeData).toBeInstanceOf(Buffer);
  });

  it("calls openai.images.generate with gpt-image-1 model", async () => {
    await generateImage("A dramatic sky.", "scene-2");
    expect(mockImagesGenerate).toHaveBeenCalledWith(
      expect.objectContaining({ model: "gpt-image-1" })
    );
  });

  it("throws for empty prompt", async () => {
    await expect(generateImage("", "scene-1")).rejects.toThrow();
  });
});

describe("Assets — generateSceneAssets", () => {
  beforeEach(() => {
    mockConvert.mockReturnValue(fakeAudioStream());
    mockImagesGenerate.mockResolvedValue({
      data: [{ b64_json: FAKE_B64_IMAGE }],
    });
    mockWriteFileSync.mockReset();
    mockMkdirSync.mockReset();
  });

  it("returns audioPath, imagePath, and durationMs", async () => {
    const result = await generateSceneAssets(
      "ep1-scene-1",
      "Hello world, this is a test.",
      "A person standing on a mountain."
    );
    expect(result).toHaveProperty("audioPath");
    expect(result).toHaveProperty("imagePath");
    expect(result).toHaveProperty("durationMs");
  });

  it("audioPath ends in .mp3 and imagePath ends in .png", async () => {
    const result = await generateSceneAssets(
      "ep1-scene-1",
      "Hello world.",
      "Blue sky."
    );
    expect(result.audioPath).toMatch(/\.mp3$/);
    expect(result.imagePath).toMatch(/\.png$/);
  });
});
