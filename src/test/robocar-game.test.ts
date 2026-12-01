import { describe, expect, it } from "vitest";

import { initialFrame, sensorStrength, stepFrame, TRACK } from "@/lib/robocar-game";

describe("Robocar game", () => {
  it("moves right toward the flashlight without changing its lane", () => {
    const result = stepFrame({ ...initialFrame(), status: "running" }, { x: 220, y: TRACK.laneY, active: true }, true, 0.04);
    expect(result.x).toBeGreaterThan(85);
    expect(TRACK.laneY).toBe(250);
  });
  it("moves left toward the flashlight", () => {
    const result = stepFrame({ ...initialFrame(), x: 220, status: "running" }, { x: 80, y: 250, active: true }, true, 0.04);
    expect(result.x).toBeLessThan(220);
  });
  it("does not move with power off", () => {
    const result = stepFrame({ ...initialFrame(), status: "running", velocity: 100 }, { x: 220, y: 250, active: true }, false, 0.04);
    expect(result.x).toBe(85);
    expect(result.left).toBe(0);
    expect(result.right).toBe(0);
  });
  it("stays still before START", () => {
    expect(stepFrame(initialFrame(), { x: 200, y: 250, active: true }, true, 0.04).x).toBe(85);
  });
  it("detects no light outside the beam", () => {
    expect(sensorStrength(85, { x: 600, y: 250, active: true })).toBe(0);
  });
  it("stops on an obstacle collision", () => {
    const result = stepFrame({ ...initialFrame(), x: 350, elapsed: 1.3, status: "running" }, { x: 400, y: 250, active: true }, true, 0.04);
    expect(result.status).toBe("crashed");
    expect(result.velocity).toBe(0);
  });
  it("wins when reaching the finish line", () => {
    const result = stepFrame({ ...initialFrame(), x: 911, status: "running" }, { x: 970, y: 250, active: true }, true, 0.04);
    expect(result.status).toBe("won");
  });
  it("RESET restores the starting position", () => {
    expect(initialFrame()).toEqual({ x: 85, velocity: 0, elapsed: 0, left: 0, right: 0, status: "ready" });
  });
});