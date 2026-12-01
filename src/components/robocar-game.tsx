import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent, ReactNode } from "react";
import { Flag, Pause, Play, Power, RotateCcw, Zap } from "lucide-react";

import { Button } from "@/components/ui/button";
import { GATES, gateY, initialFrame, sensorStrength, stepFrame, TRACK, TRACK_PATH, trackAngle, trackY } from "@/lib/robocar-game";
import type { Light } from "@/lib/robocar-game";

function Robot({ x, moving, left, right }: { x: number; moving: boolean; left: number; right: number }): ReactNode {
  return (
    <g transform={`translate(${String(x)}, ${String(trackY(x))}) rotate(${String(trackAngle(x) * 180 / Math.PI)})`} className={moving ? "robot moving" : "robot"}>
      <ellipse cy="43" rx="64" ry="12" className="robot-shadow" />
      {[-34, 34].flatMap((wheelX) => [-35, 35].map((wheelY) => (
        <g key={`${String(wheelX)}-${String(wheelY)}`} transform={`translate(${String(wheelX)}, ${String(wheelY)})`}>
          <rect x="-13" y="-10" width="26" height="20" rx="5" className="robot-tire" />
          <rect x="-10" y="-8" width="20" height="16" rx="4" className="robot-wheel" />
          <path d="M-6 -7V7 M0 -7V7 M6 -7V7" className="wheel-tread" />
          <circle r="3" className="robot-bolt" />
        </g>
      )))}
      <rect x="-52" y="-30" width="104" height="60" rx="9" className="robot-chassis" />
      <path d="M-47 -24H47 M-47 24H47" className="chassis-edge" />
      {[-44, 44].flatMap((boltX) => [-22, 22].map((boltY) => <circle key={`${String(boltX)}-${String(boltY)}`} cx={boltX} cy={boltY} r="2.5" className="robot-bolt" />))}
      <rect x="-31" y="-18" width="37" height="34" rx="3" className="robot-board" />
      <rect x="-24" y="-9" width="18" height="13" rx="1" className="robot-chip" />
      <path d="M-29 -14H2 M-29 12H2" className="board-pins" />
      <rect x="-39" y="-7" width="10" height="13" rx="1" className="robot-bolt" />
      <rect x="12" y="-20" width="23" height="38" rx="3" className="robot-chip" />
      <path d="M17 -15V13 M24 -15V13 M31 -15V13" className="battery-lines" />
      <path d="M-12 8Q0 30 22 18 M-18 -17Q8 -36 29 -18" className="robot-wire" />
      <path d="M-30 13Q0 23 39 6" className="robot-wire wire-secondary" />
      <rect x="35" y="-8" width="12" height="16" rx="2" className="robot-driver" />
      <circle cx="-38" cy="0" r="7" className="ldr-housing" />
      <circle cx="38" cy="0" r="7" className="ldr-housing" />
      <circle cx="-38" cy="0" r="4" className="ldr-light" opacity={0.2 + left * 0.8} />
      <circle cx="38" cy="0" r="4" className="ldr-light" opacity={0.2 + right * 0.8} />
    </g>
  );
}

function Sensor({ label, strength }: { label: string; strength: number }): ReactNode {
  return <div className="game-sensor"><div className="flex items-center justify-between gap-4 text-xs"><span>{label}</span><span className="font-mono text-accent">{Math.round(strength * 100)}%</span></div><meter min="0" max="1" value={strength} aria-label={label} /></div>;
}

function FinishConfetti(): ReactNode {
  const confettiRef = useRef<SVGGElement>(null);
  useEffect(() => {
    const animations = confettiRef.current?.querySelectorAll<SVGAnimationElement>("animateMotion, animateTransform, animate");
    animations?.forEach((animation) => { animation.beginElement(); });
  }, []);
  return <g ref={confettiRef} className="finish-confetti" aria-hidden="true" pointerEvents="none">
    {Array.from({ length: 84 }, (_, i) => {
      const originX = i % 2 === 0 ? 80 : 920;
      const endX = 70 + (i * 137) % 860;
      const peakY = -60 - (i * 31) % 180;
      return <g key={i} className={`confetti-color-${String(i % 4)}`}>
        <animateMotion path={`M${String(originX)} 400 Q${String((originX + endX) / 2)} ${String(peakY)} ${String(endX)} 500`} dur={`${String(2.2 + (i % 8) * 0.15)}s`} begin="indefinite" fill="freeze" />
        <rect x="-4" y="-2" width="8" height="5" rx="1">
          <animateTransform attributeName="transform" type="rotate" from="0" to={String((i % 2 === 0 ? 1 : -1) * 1080)} begin="indefinite" dur="3s" fill="freeze" />
          <animate attributeName="opacity" values="1;1;0" keyTimes="0;0.8;1" begin="indefinite" dur="3.6s" fill="freeze" />
        </rect>
      </g>;
    })}
  </g>;
}

export function RobocarGame(): ReactNode {
  const [frame, setFrame] = useState(initialFrame);
  const [powered, setPowered] = useState(true);
  const [paused, setPaused] = useState(false);
  const [light, setLight] = useState<Light>({ x: 210, y: 250, active: false });
  const lightRef = useRef(light);
  useEffect(() => {
    lightRef.current = light;
  }, [light]);
  useEffect(() => {
    let previous = performance.now();
    let request = 0;
    const animate = (now: number): void => {
      const delta = (now - previous) / 1000;
      previous = now;
      setFrame((current) => stepFrame(current, lightRef.current, true, delta));
      request = requestAnimationFrame(animate);
    };
    if (frame.status === "running" && !paused && powered) {
      request = requestAnimationFrame(animate);
    }
    return () => { cancelAnimationFrame(request); };
  }, [frame.status, paused, powered]);

  const point = (event: PointerEvent<SVGSVGElement>): void => {
    const bounds = event.currentTarget.getBoundingClientRect();
    setLight({ x: (event.clientX - bounds.left) / bounds.width * TRACK.width, y: (event.clientY - bounds.top) / bounds.height * TRACK.height, active: true });
  };
  const keyboardLight = (event: KeyboardEvent<SVGSVGElement>): void => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      const movement = event.key === "ArrowLeft" ? -40 : 40;
      setLight((current) => {
        const x = Math.max(0, Math.min(1000, current.x + movement));
        return { x, y: trackY(x), active: true };
      });
    }
  };
  const start = (): void => {
    if (frame.status === "running") {
      setPaused((current) => !current);
    } else {
      setFrame({ ...initialFrame(), status: "running" });
      setPaused(false);
    }
  };
  const reset = (): void => {
    setFrame(initialFrame());
    setPaused(false);
    setLight({ x: 210, y: 250, active: false });
  };
  const moving = powered && !paused && Math.abs(frame.velocity) > 3;
  const left = powered ? sensorStrength(frame.x - 38, light) : 0;
  const right = powered ? sensorStrength(frame.x + 38, light) : 0;
  let direction = "IDLE";
  if (!powered) { direction = "POWER OFF"; }
  else if (paused) { direction = "PAUSED"; }
  else if (frame.status === "won") { direction = "FINISHED"; }
  else if (frame.status === "crashed") { direction = "COLLISION"; }
  else if (frame.status === "ready") { direction = "READY"; }
  else if (moving) { direction = frame.velocity < 0 ? "LEFT" : "RIGHT"; }
  const startLabel = frame.status === "running" ? (paused ? "RESUME" : "PAUSE") : "START";
  return (
    <section className="mx-auto max-w-6xl px-6 pb-28" aria-labelledby="game-title">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <div><p className="mb-2 text-sm uppercase text-accent">Light lab / 01</p><h2 id="game-title" className="font-display text-4xl font-bold md:text-5xl">Robocar playground</h2></div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground"><Zap className="size-4 text-primary" /> Arduino UNO R3</div>
      </div>
      <div className="game-console">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-5 py-4">
          <div className="flex items-center gap-3"><span className={`game-power-led ${powered ? "is-on" : ""}`} /><span className="font-mono text-sm" role="status" aria-live="polite">{direction}</span></div>
          <div className="flex items-center gap-4 font-mono text-xs text-muted-foreground"><span>{frame.elapsed.toFixed(1)} s</span><span className="flex items-center gap-2"><Flag className="size-3" />{Math.round(Math.max(0, (frame.x - TRACK.start) / (TRACK.finish - TRACK.start)) * 100)}%</span></div>
        </div>
        <svg className="game-track" viewBox="0 0 1000 460" role="application" aria-label="Light-chasing robocar track. Move your flashlight with the mouse, touch, or left and right arrow keys." tabIndex={0} onPointerMove={point} onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); point(event); }} onPointerLeave={() => { setLight((current) => ({ ...current, active: false })); }} onKeyDown={keyboardLight}>
          <defs>
            <pattern id="track-grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" className="track-grid-line" fill="none" /></pattern>
            <pattern id="finish-checks" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" className="finish-dark" /><path d="M0 0H10V10H0Z M10 10H20V20H10Z" className="finish-light" /></pattern>
            <radialGradient id="flashlight-glow"><stop className="flashlight-core" offset="0" stopOpacity=".5" /><stop className="flashlight-core" offset=".35" stopOpacity=".16" /><stop className="flashlight-core" offset="1" stopOpacity="0" /></radialGradient>
          </defs>
          <rect width="1000" height="460" className="track-base" /><rect width="1000" height="460" fill="url(#track-grid)" />
          <path d={TRACK_PATH} className="track-neon curved-track-border" />
          <path d={TRACK_PATH} className="track-lane curved-track-lane" />
          <path d={TRACK_PATH} className="track-center" fill="none" strokeDasharray="12 18" />
          <text x="40" y="365" className="track-label">START</text><text x="875" y="365" className="track-label">FINISH</text>
          <g transform={`translate(910, ${String(trackY(910))}) rotate(${String(trackAngle(910) * 180 / Math.PI)})`}><rect x="0" y="-55" width="30" height="110" fill="url(#finish-checks)" opacity=".65" /></g>
          {GATES.map((gate, i) => <g key={gate.x}><path d={`M${String(gate.x)} ${String(trackY(gate.x) - 230)}V${String(trackY(gate.x) + 75)}`} className="gate-rail" /><text x={gate.x} y="425" textAnchor="middle" className="track-label">GATE 0{i + 1}</text><g transform={`translate(${String(gate.x)}, ${String(gateY(frame.elapsed, gate.phase, gate.x))})`}><rect x="-14" y="-55" width="28" height="110" rx="4" className="gate-body" /><path d="M-10 -42L10 -22 M-10 -12L10 8 M-10 18L10 38" className="gate-stripes" /></g></g>)}
          {light.active && powered ? <g pointerEvents="none"><circle cx={light.x} cy={light.y} r="260" fill="url(#flashlight-glow)" /><circle cx={light.x} cy={light.y} r="10" className="flashlight-ring" /><path d={`M${String(light.x - 17)} ${String(light.y)}h8 M${String(light.x + 9)} ${String(light.y)}h8 M${String(light.x)} ${String(light.y - 17)}v8 M${String(light.x)} ${String(light.y + 9)}v8`} className="flashlight-ring" /></g> : null}
          <Robot x={frame.x} moving={moving} left={left} right={right} />
          {frame.status === "won" || frame.status === "crashed" ? <g><rect x="280" y="54" width="440" height="70" className="track-base" /><text x="500" y="100" textAnchor="middle" className="game-result">{frame.status === "won" ? "FINISH LINE REACHED" : "OBSTACLE CONTACT"}</text></g> : null}
          {frame.status === "won" ? <FinishConfetti /> : null}
        </svg>
        <div className="game-dashboard">
          <div className="grid grid-cols-2 gap-6"><Sensor label="LEFT LDR · A0" strength={left} /><Sensor label="RIGHT LDR · A1" strength={right} /></div>
          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={start} disabled={!powered} size="sm">{frame.status === "running" && !paused ? <Pause /> : <Play />}{startLabel}</Button>
            <Button onClick={reset} variant="outline" size="sm"><RotateCcw />RESET</Button>
            <Button onClick={() => { setPowered((current) => !current); }} variant={powered ? "secondary" : "outline"} size="sm" aria-pressed={powered}><Power />{powered ? "ON" : "OFF"}</Button>
          </div>
        </div>
      </div>
    </section>
  );
}