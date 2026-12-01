import { createFileRoute } from "@tanstack/react-router";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";

import car1 from "@/assets/car1.jpg.asset.json";
import car2 from "@/assets/car2.jpg.asset.json";
import gallery1 from "@/assets/robocar-gallery-1.webp.asset.json";
import gallery2 from "@/assets/robocar-gallery-2.webp.asset.json";
import gallery3 from "@/assets/robocar-gallery-3.webp.asset.json";
import gallery4 from "@/assets/robocar-gallery-4.webp.asset.json";
import networkBg from "@/assets/robocar-network-bg.webp.asset.json";
import { RobocarGame } from "@/components/robocar-game";
import { Button } from "@/components/ui/button";
import { useScrollY } from "@/hooks/use-scroll-y";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Light Chasing Robocar — Arduino UNO R3 Project" },
      {
        name: "description",
        content:
          "A four-wheel Arduino UNO R3 robot car that senses light with LDR modules and drives towards it.",
      },
      { property: "og:title", content: "Light Chasing Robocar — Arduino UNO R3 Project" },
      { property: "og:description", content: "Explore an Arduino UNO R3 light-following robocar, its components, sketch and project gallery." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const STARS = Array.from({ length: 60 }, (_, i) => ({
  left: (i * 37) % 100,
  top: (i * 53) % 60,
  delay: (i % 7) * 0.4,
  size: (i % 3) + 1,
}));

function shift(y: number, speed: number): CSSProperties {
  return { transform: `translate3d(0, ${String(y * speed)}px, 0)` };
}

function Hero(): ReactNode {
  const y = useScrollY();
  return (
    <section className="relative h-[110vh] overflow-hidden bg-linear-to-b from-sky-top via-sky-mid to-sky-low">
      <div className="absolute inset-0" style={shift(y, 0.1)}>
        {STARS.map((s) => (
          <span
            key={`${String(s.left)}-${String(s.top)}`}
            className="absolute rounded-full bg-foreground animate-twinkle"
            style={{
              left: `${String(s.left)}%`,
              top: `${String(s.top)}%`,
              width: s.size,
              height: s.size,
              animationDelay: `${String(s.delay)}s`,
            }}
          />
        ))}
      </div>
      <div className="absolute left-1/2 top-[6%] -translate-x-1/2" style={shift(y, 0.3)}>
        <div className="size-64 rounded-full bg-glow/40 blur-3xl animate-pulse-glow" />
        <div className="absolute inset-0 m-auto size-24 rounded-full bg-glow shadow-[0_0_120px_40px] shadow-glow/60" />
      </div>
      <svg className="absolute bottom-0 w-full" viewBox="0 0 1440 400" preserveAspectRatio="none" style={shift(y, 0.25)}>
        <path className="fill-hill-far" d="M0 260 Q 240 140 480 230 T 960 210 T 1440 240 V400 H0Z" />
      </svg>
      <svg className="absolute bottom-0 w-full" viewBox="0 0 1440 300" preserveAspectRatio="none" style={shift(y, 0.15)}>
        <path className="fill-hill-mid" d="M0 200 Q 360 90 720 190 T 1440 170 V300 H0Z" />
      </svg>
      <svg className="absolute -bottom-1 w-full" viewBox="0 0 1440 200" preserveAspectRatio="none">
        <path className="fill-background" d="M0 120 Q 480 40 960 110 T 1440 100 V200 H0Z" />
      </svg>
      <div className="relative z-10 mx-auto flex h-screen max-w-5xl flex-col items-center justify-center px-6 text-center" style={shift(y, -0.35)}>
        <p className="mb-4 rounded-full border border-border bg-background/30 px-4 py-1 text-sm tracking-widest text-primary uppercase backdrop-blur">
          Arduino UNO R3 · Mini Project
        </p>
        <h1 className="font-display text-5xl font-bold leading-tight md:text-7xl">
          The Light Chasing <span className="text-primary">Robocar</span>
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
          A little four-wheeled robot that sees light and drives straight towards it — built with an
          Arduino, two light sensors and a motor driver.
        </p>
        <a href="#how" className="mt-10 rounded-full bg-primary px-8 py-3 font-semibold text-primary-foreground shadow-lg shadow-primary/30 transition hover:scale-105">
          See how it works
        </a>
      </div>
    </section>
  );
}

function Banner({ img, title, text, speed }: { img: string; title: string; text: string; speed: number }): ReactNode {
  const y = useScrollY();
  const ref = useRef<HTMLElement>(null);
  const top = ref.current === null ? 0 : ref.current.offsetTop;
  return (
    <section ref={ref} className="relative h-[70vh] overflow-hidden">
      <div
        className="absolute inset-x-0 -top-[30%] h-[160%] bg-cover bg-center"
        style={{ backgroundImage: `url(${img})`, ...shift(y - top, speed) }}
      />
      <div className="absolute inset-0 bg-linear-to-r from-background/90 via-background/50 to-transparent" />
      <div className="relative mx-auto flex h-full max-w-6xl flex-col justify-center px-6">
        <h2 className="max-w-lg font-display text-4xl font-bold md:text-5xl">{title}</h2>
        <p className="mt-4 max-w-md text-lg text-muted-foreground">{text}</p>
      </div>
    </section>
  );
}

const PARTS = [
  { name: "Arduino UNO R3", note: "The brain — reads the sensors and decides which way to go." },
  { name: "2 × LDR sensor modules", note: "Light-dependent resistors on the front corners act as the eyes." },
  { name: "L298N motor driver", note: "Turns the Arduino's small signals into motor power." },
  { name: "4 × BO gear motors + wheels", note: "Yellow geared motors give the car its grip and push." },
  { name: "3 × 18650 Li-ion cells", note: "About 11.1 V of rechargeable power in one holder." },
  { name: "Acrylic chassis + switch", note: "Clear two-deck frame with an on/off rocker switch." },
];

const STEPS = [
  { t: "Sense", d: "Both LDRs measure how bright it is on the left and right." },
  { t: "Compare", d: "The Arduino compares the two readings against a set threshold." },
  { t: "Decide", d: "Brighter on the left → turn left. Brighter on the right → turn right. Both bright → go forward." },
  { t: "Drive", d: "Commands go to the L298N, which spins the motors. No light → the car stops." },
];

const CODE = ` // Arduino Uno R3 light-following robot
// Two motors on each L298N output channel
// LDR analog outputs connected to A0 and A1

const byte LEFT_LDR  = A0;
const byte RIGHT_LDR = A1;

const byte ENA = 5;  // Left motor speed (PWM)
const byte IN1 = 8;
const byte IN2 = 9;

const byte ENB = 6;  // Right motor speed (PWM)
const byte IN3 = 10;
const byte IN4 = 11;

const int MOTOR_SPEED = 70;   // Reduced speed: 80/255
const int DEADBAND = 70;      // Increase if the robot jitters

// With this setting, a reading below the threshold means light detected.
// Change this after checking sensor readings in Serial Monitor.
const int LIGHT_THRESHOLD = 200;

void setup() {
  pinMode(ENA, OUTPUT);
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);

  pinMode(ENB, OUTPUT);
  pinMode(IN3, OUTPUT);
  pinMode(IN4, OUTPUT);

  Serial.begin(9600);
  stopMotors();
}

void loop() {
  int leftValue = analogRead(LEFT_LDR);
  int rightValue = analogRead(RIGHT_LDR);

  Serial.print("Left: ");
  Serial.print(leftValue);
  Serial.print("  Right: ");
  Serial.println(rightValue);

  // Stop if neither sensor detects enough light.
  bool leftSeesLight = leftValue < LIGHT_THRESHOLD;
  bool rightSeesLight = rightValue < LIGHT_THRESHOLD;

  if (!leftSeesLight && !rightSeesLight) {
    stopMotors();
  } else {
    int difference = leftValue - rightValue;

    // Lower reading means brighter light.
    if (abs(difference) <= DEADBAND) {
      moveForward();
    } else if (difference < 0) {
      turnLeft();
    } else {
      turnRight();
    }
  }

  delay(30);
}

void moveForward() {
  digitalWrite(IN1, HIGH);
  digitalWrite(IN2, LOW);
  digitalWrite(IN3, HIGH);
  digitalWrite(IN4, LOW);

  analogWrite(ENA, MOTOR_SPEED);
  analogWrite(ENB, MOTOR_SPEED);
}

void turnLeft() {
  // Pivot left
  digitalWrite(IN1, LOW);
  digitalWrite(IN2, HIGH);
  digitalWrite(IN3, HIGH);
  digitalWrite(IN4, LOW);

  analogWrite(ENA, MOTOR_SPEED);
  analogWrite(ENB, MOTOR_SPEED);
}

void turnRight() {
  // Pivot right
  digitalWrite(IN1, HIGH);
  digitalWrite(IN2, LOW);
  digitalWrite(IN3, LOW);
  digitalWrite(IN4, HIGH);

  analogWrite(ENA, MOTOR_SPEED);
  analogWrite(ENB, MOTOR_SPEED);
}

void stopMotors() {
  analogWrite(ENA, 0);
  analogWrite(ENB, 0);

  digitalWrite(IN1, LOW);
  digitalWrite(IN2, LOW);
  digitalWrite(IN3, LOW);
  digitalWrite(IN4, LOW);
}                      p
}`;

function Index(): ReactNode {
  const [codeExpanded, setCodeExpanded] = useState(false);
  return (
    <main className="overflow-x-hidden bg-background text-foreground">
      <Hero />

      <section id="how" className="mx-auto max-w-6xl px-6 py-28">
        <p className="text-sm tracking-widest text-accent uppercase">How it works</p>
        <h2 className="mt-2 font-display text-4xl font-bold md:text-5xl">Follow the brightest spot</h2>
        <div className="mt-14 grid gap-6 md:grid-cols-4">
          {STEPS.map((s, i) => (
            <div key={s.t} className="rounded-2xl border border-border bg-card p-6 transition hover:-translate-y-1 hover:border-primary/50">
              <span className="font-display text-5xl font-bold text-primary/40">0{i + 1}</span>
              <h3 className="mt-3 font-display text-xl font-semibold">{s.t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <Banner img={car2.url} speed={-0.12} title="Built on the bench, ready for the road" text="A clear acrylic chassis shows off every wire, from the Arduino to the motor driver." />

      <section className="mx-auto max-w-6xl px-6 py-28">
        <p className="text-sm tracking-widest text-accent uppercase">Components</p>
        <h2 className="mt-2 font-display text-4xl font-bold md:text-5xl">What's inside</h2>
        <div className="mt-14 grid gap-10 md:grid-cols-[1fr_1fr] md:items-center">
          <img src={networkBg.url} alt="Light chasing robocar on a glowing navy network background" loading="lazy" className="aspect-[3/4] w-full rounded-3xl object-cover shadow-2xl shadow-primary/10" />
          <ul className="space-y-4">
            {PARTS.map((p) => (
              <li key={p.name} className="flex gap-4 rounded-xl border border-border bg-card/60 p-4">
                <span className="mt-1.5 size-3 shrink-0 rounded-full bg-primary shadow-[0_0_12px] shadow-primary" />
                <div className="min-w-0">
                  <h3 className="font-semibold">{p.name}</h3>
                  <p className="text-sm text-muted-foreground">{p.note}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Banner img={car1.url} speed={-0.1} title="Two eyes that love the light" text="Shine a torch at it and watch the car turn to chase the beam." />

      <section className="mx-auto max-w-6xl px-6 py-28">
        <p className="text-sm tracking-widest text-accent uppercase">The code</p>
        <h2 className="mt-2 font-display text-4xl font-bold md:text-5xl">Arduino sketch</h2>
        <p className="mt-4 max-w-2xl text-muted-foreground">A simple sketch: read both sensors, compare, and steer. Adjust the threshold to match your room's lighting.</p>
        <pre id="arduino-sketch" className="mt-10 overflow-x-auto rounded-2xl border border-border bg-hill-near p-6 text-sm leading-relaxed text-accent">
          <code>{codeExpanded ? CODE : `${CODE.split("\n").slice(0, 16).join("\n")}\n…`}</code>
        </pre>
        <Button className="mt-4" variant="outline" aria-expanded={codeExpanded} aria-controls="arduino-sketch" onClick={() => { setCodeExpanded((current) => !current); }}>
          {codeExpanded ? <ChevronUp /> : <ChevronDown />}
          {codeExpanded ? "Read less" : "Read more"}
        </Button>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-28">
        <h2 className="font-display text-4xl font-bold md:text-5xl">Gallery</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[gallery1, gallery2, gallery3, gallery4].map((c, i) => (
            <img key={c.url} src={c.url} alt={`Light chasing robocar view ${String(i + 1)}`} loading="lazy" className="aspect-[3/4] w-full rounded-2xl object-cover transition hover:scale-[1.03]" />
          ))}
        </div>
      </section>

      <RobocarGame />
    </main>
  );
}
