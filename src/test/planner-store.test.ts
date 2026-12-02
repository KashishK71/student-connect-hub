import { beforeEach, describe, expect, it } from "vitest";
import { actions, DEFAULT_REMINDERS, getState } from "@/lib/planner/store";

describe("planner local data", () => {
  beforeEach(() => {
    window.localStorage.clear();
    actions.clearData();
  });

  it("starts with reminders disabled and a ten-minute lead time", () => {
    expect(DEFAULT_REMINDERS).toEqual({ email: false, push: false, calendar: false, minutesBefore: 10 });
  });

  it("removes saved planner data and clears the active student state", () => {
    actions.update({ name: "Saved student" });
    expect(window.localStorage.getItem("ai-study-planner:v1")).not.toBeNull();

    actions.clearData();

    expect(window.localStorage.getItem("ai-study-planner:v1")).toBeNull();
    expect(getState().name).toBe("");
    expect(getState().subjects).toHaveLength(0);
    expect(getState().tasks).toHaveLength(0);
    expect(getState().onboarded).toBe(false);
  });
});