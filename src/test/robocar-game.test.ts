import { describe, expect, it } from "vitest";

import { initialFrame, sensorStrength, stepFrame, trackAngle, trackY } from "@/lib/robocar-game";

describe("Robocar game", () => {
  it("moves right toward the flashlight along the curved lane", () => {
    const result = stepFrame({ ...initialFrame(), status: "running" }, { x: 220, y: trackY(220), active: true }, true, 0.04);
    expect(result.x).toBeGreaterThan(85);
    expect(trackY(result.x)).toBeGreaterThan(250);
  });
  it("curves in both directions and aligns the car with the road", () => {
    expect(trackY(291.25)).toBeCloseTo(315);
    expect(trackY(703.75)).toBeCloseTo(185);
    expect(trackAngle(291.25)).toBeCloseTo(0);
    expect(trackY(910)).toBeCloseTo(250);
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