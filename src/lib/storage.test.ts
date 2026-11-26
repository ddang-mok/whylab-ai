import { describe, it, expect } from "vitest";
import {
  decodeState,
  emptyState,
  loadState,
  saveState,
  STORAGE_KEY,
} from "./storage";
describe("versioned learning storage", () => {
  it("recovers safely from corrupt, invalid and future data", () => {
    for (const value of [
      null,
      "{",
      JSON.stringify({ version: 2 }),
      JSON.stringify({ ...emptyState(), reflections: [null] }),
      JSON.stringify({ ...emptyState(), completedLessons: [1] }),
    ])
      expect(decodeState(value)).toEqual(emptyState());
  });
  it("round trips real progress and self reflection only", () => {
    const values = new Map<string, string>();
    const storage = {
      getItem: (key: string) => values.get(key) || null,
      setItem: (key: string, value: string) => {
        values.set(key, value);
      },
    };
    const state = {
      ...emptyState(),
      completedLessons: ["110v"],
      reflections: [
        {
          id: "a",
          createdAt: "2026-11-23T00:00:00Z",
          observation: "5 V",
          hypothesis: "比例",
          evidence: "5 mA",
          conclusion: "이상적 모델",
          source: "self" as const,
        },
      ],
    };
    saveState(storage, state);
    expect(values.has(STORAGE_KEY)).toBe(true);
    expect(loadState(storage)).toEqual(state);
    expect(
      decodeState(
        JSON.stringify({
          ...state,
          reflections: [{ ...state.reflections[0], source: "fake-ai" }],
        }),
      ),
    ).toEqual(emptyState());
  });
});
