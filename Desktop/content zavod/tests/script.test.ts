import { describe, it, expect, vi, beforeEach } from "vitest";

process.env.OPENAI_API_KEY = "test-openai-key";

// ─── Hoisted mocks ────────────────────────────────────────────────────────────

const { mockGenerateObject } = vi.hoisted(() => ({
  mockGenerateObject: vi.fn(),
}));

vi.mock("ai", () => ({ generateObject: mockGenerateObject }));
vi.mock("@ai-sdk/openai", () => ({ openai: vi.fn().mockReturnValue("mock-model") }));

// ─── Static imports ───────────────────────────────────────────────────────────

import { synthesizeScript } from "@/pipeline/script-synthesizer/index";

// ─── Fixture ─────────────────────────────────────────────────────────────────

const FIXTURE_SCRIPT = {
  title: "Why 3 States Are Quietly Fixing American Civics Education",
  hook: "80% of Americans can't name their state bird. Here's why that's a symptom of something way bigger.",
  scenes: [
    {
      id: 1,
      title: "The Hook — The Stat That Stops the Scroll",
      script:
        "Pull up any civics quiz and watch adults fail it in real time. This isn't a fluke — it's the result of 30 years of gutting what actually matters in schools.",
      duration_estimate: "~30s",
      visual_cue: "Split screen: quiz question / shocked reaction faces",
    },
    {
      id: 2,
      title: "The Problem — How It Got This Bad",
      script:
        "Since 2010, average civics scores dropped 14 points. That tracks: budgets got slashed, teachers got overwhelmed, and standardized tests replaced critical thinking. Here's the receipts.",
      duration_estimate: "~90s",
      visual_cue: "Graph animation of declining test scores",
    },
    {
      id: 3,
      title: "The Fix — What 3 States Got Right",
      script:
        "Idaho. Texas. Florida. Three states, three different approaches, one result: students who actually know how their government works. We break down the exact playbook.",
      duration_estimate: "~2min",
      visual_cue: "US map highlighting the three states",
    },
    {
      id: 4,
      title: "The Takeaway — What You Can Do Right Now",
      script:
        "You don't need to wait for a state mandate. Three concrete actions you can take this week to fix this in your own household.",
      duration_estimate: "~45s",
      visual_cue: "Checklist animation",
    },
  ],
  total_duration_estimate: "~5 min",
  cta: "Share this with someone who thinks civics doesn't matter anymore.",
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("Script Synthesizer — synthesizeScript", () => {
  beforeEach(() => {
    mockGenerateObject.mockResolvedValue({ object: FIXTURE_SCRIPT });
  });

  it("returns an object with required top-level keys", async () => {
    const result = await synthesizeScript("Why civics education is failing Americans");
    expect(result).toHaveProperty("title");
    expect(result).toHaveProperty("hook");
    expect(result).toHaveProperty("scenes");
    expect(result).toHaveProperty("total_duration_estimate");
    expect(result).toHaveProperty("cta");
  });

  it("hook is no more than 25 words (fits in 3 seconds at 125 wpm)", async () => {
    const result = await synthesizeScript("Why civics education is failing Americans");
    const wordCount = result.hook.trim().split(/\s+/).length;
    expect(wordCount).toBeLessThanOrEqual(25);
  });

  it("returns at least 3 scenes", async () => {
    const result = await synthesizeScript("Why civics education is failing Americans");
    expect(result.scenes.length).toBeGreaterThanOrEqual(3);
  });

  it("each scene has id, title, script, duration_estimate, visual_cue", async () => {
    const result = await synthesizeScript("Why civics education is failing Americans");
    for (const scene of result.scenes) {
      expect(scene).toHaveProperty("id");
      expect(scene).toHaveProperty("title");
      expect(scene).toHaveProperty("script");
      expect(scene).toHaveProperty("duration_estimate");
      expect(scene).toHaveProperty("visual_cue");
    }
  });

  it("scene ids are sequential starting from 1", async () => {
    const result = await synthesizeScript("Why civics education is failing Americans");
    result.scenes.forEach((scene, idx) => {
      expect(scene.id).toBe(idx + 1);
    });
  });

  it("hook does not start with banned YouTube opener phrases", async () => {
    const result = await synthesizeScript("Why civics education is failing Americans");
    const hook = result.hook.toLowerCase();
    const banned = [
      "in today's video",
      "welcome back",
      "hey guys",
      "don't forget to",
      "in this video",
      "today we're going to",
      "so in this",
    ];
    for (const phrase of banned) {
      expect(hook).not.toContain(phrase);
    }
  });

  it("cta is a non-empty string", async () => {
    const result = await synthesizeScript("Why civics education is failing Americans");
    expect(typeof result.cta).toBe("string");
    expect(result.cta.trim().length).toBeGreaterThan(0);
  });

  it("throws for an empty idea string", async () => {
    await expect(synthesizeScript("")).rejects.toThrow("idea");
  });

  it("throws for a whitespace-only idea string", async () => {
    await expect(synthesizeScript("   ")).rejects.toThrow("idea");
  });

  it("accepts an optional niche and format", async () => {
    const result = await synthesizeScript("How stoicism changed my mornings", {
      niche: "self-improvement",
      format: "long",
    });
    expect(result).toHaveProperty("hook");
  });
});
