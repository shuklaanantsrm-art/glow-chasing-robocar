import Matter from "matter-js";

const { Bodies, Body, Query } = Matter;

export const TRACK = { width: 1000, height: 460, laneY: 250, start: 85, finish: 910 };
export const GATES = [{ x: 350, phase: 0 }, { x: 640, phase: 2.6 }];

export function trackY(x: number): number {
  return TRACK.laneY + 65 * Math.sin((x - TRACK.start) / (TRACK.finish - TRACK.start) * Math.PI * 2);
}

export function trackAngle(x: number): number {
  const slope = 65 * Math.PI * 2 / (TRACK.finish - TRACK.start) * Math.cos((x - TRACK.start) / (TRACK.finish - TRACK.start) * Math.PI * 2);
  return Math.atan(slope);
}

export const TRACK_PATH = Array.from({ length: 189 }, (_, i) => {
  const x = 30 + i * 5;
  return `${i === 0 ? "M" : "L"}${String(x)} ${String(trackY(x))}`;
}).join(" ");

export interface Light {
  readonly x: number;
  readonly y: number;
  readonly active: boolean;
}

export interface GameFrame {
  readonly x: number;
  readonly velocity: number;
  readonly elapsed: number;
  readonly left: number;
  readonly right: number;
  readonly status: "ready" | "running" | "won" | "crashed";
}

export function initialFrame(): GameFrame {
  return { x: TRACK.start, velocity: 0, elapsed: 0, left: 0, right: 0, status: "ready" };
}

export function sensorStrength(sensorX: number, light: Light): number {
  if (!light.active) {
    return 0;
  }
  return Math.max(0, 1 - Math.hypot(light.x - sensorX, light.y - trackY(sensorX)) / 260);
}

export function gateY(elapsed: number, phase: number, x: number): number {
  return trackY(x) - 105 + Math.sin(elapsed * 1.15 + phase) * 100;
}

export function stepFrame(frame: GameFrame, light: Light, powered: boolean, delta: number): GameFrame {
  const left = sensorStrength(frame.x - 38, light);
  const right = sensorStrength(frame.x + 38, light);
  if (frame.status !== "running" || !powered) {
    return { ...frame, velocity: 0, left: powered ? left : 0, right: powered ? right : 0 };
  }
  const dt = Math.min(delta, 0.04);
  const difference = right - left;
  const target = Math.abs(difference) > 0.025 ? Math.sign(difference) * Math.min(155, Math.abs(difference) * 650) : 0;
  const velocity = frame.velocity + (target - frame.velocity) * (1 - Math.exp(-dt * 9));
  const x = Math.max(65, Math.min(935, frame.x + velocity * dt));
  const elapsed = frame.elapsed + dt;
  const car = Bodies.rectangle(x, trackY(x), 100, 66);
  Body.setAngle(car, trackAngle(x));
  Body.setVelocity(car, { x: velocity, y: 0 });
  const obstacles = GATES.map((gate) => Bodies.rectangle(gate.x, gateY(elapsed, gate.phase, gate.x), 28, 110));
  const collided = Query.collides(car, obstacles).length > 0;
  let status: GameFrame["status"] = "running";
  if (collided) {
    status = "crashed";
  } else if (x >= TRACK.finish) {
    status = "won";
  }
  return { x, velocity: status === "running" ? velocity : 0, elapsed, left, right, status };
}