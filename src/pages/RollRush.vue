<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";

const screen = ref<HTMLCanvasElement>();
const mode = ref<"ready" | "run" | "pause" | "lost" | "won">("ready");
const distance = ref(0);
const cooldown = ref(0);
const course = [
  2.5, 6, 9, 12, 15, 17, 20, 23, 25, 28, 30, 32, 35, 37, 39, 42, 44, 46, 48, 50,
  52, 54, 56, 58.5,
];
const walls = new Set([9, 17, 25, 32, 39, 46, 50, 56]);
const broken = new Set<number>();
let time = 0,
  jump = 0,
  shot = -1,
  burst = -1,
  impact = 0;
let frame = 0,
  previous = 0;
let ctx: CanvasRenderingContext2D;
const height = () => 256 * jump * (1 - jump);
const position = (second: number) => 92 + (second - time) * 138;

function start() {
  if (mode.value !== "pause") {
    time = jump = distance.value = cooldown.value = 0;
    shot = burst = -1;
    broken.clear();
  }
  previous = performance.now();
  mode.value = "run";
}
function pause() {
  if (mode.value === "run") mode.value = "pause";
}
function action(fire: boolean) {
  if (mode.value !== "run") return;
  if (!fire && !jump) jump = 0.001;
  // 공중에서도 다음 장애물을 제거할 수 있도록 지면을 따라 발사한다.
  if (fire && !cooldown.value) {
    shot = 92;
    cooldown.value = 1.4;
  }
}
function key(e: KeyboardEvent) {
  if (!["Space", "ArrowUp", "KeyX", "Escape", "Enter"].includes(e.code)) return;
  e.preventDefault();
  if (e.repeat) return;
  if (e.code === "Escape") {
    if (mode.value === "pause") start();
    else pause();
  } else if (mode.value !== "run") {
    if (e.code === "Space" || e.code === "Enter") start();
  } else if (e.code !== "Enter") action(e.code === "KeyX");
}
function update(dt: number) {
  time = Math.min(60, time + dt);
  distance.value = Math.floor(time * 10);
  cooldown.value = Math.max(0, cooldown.value - dt);
  if (jump && (jump += dt) >= 1) jump = 0;
  if (shot >= 0 && (shot += 430 * dt) > 490) shot = -1;
  for (const second of course) {
    const x = position(second);
    if (broken.has(second) || x < 44 || x > 490) continue;
    if (shot >= x && x + 26 >= 92) {
      broken.add(second);
      shot = -1;
      burst = time;
      impact = x;
      continue;
    }
    const dx = Math.max(0, x - 80, 80 - x - 26);
    const dy = Math.max(0, height() + 12 - (walls.has(second) ? 78 : 26));
    if (dx * dx + dy * dy < 144) mode.value = "lost";
  }
  if (time === 60) mode.value = "won";
}

function rect(x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}
function disk(x: number, y: number, r: number, color: string) {
  for (let i = -r; i <= r; i++) {
    const half = Math.round(Math.sqrt(r * r - i * i));
    rect(x - half, y + i, half * 2 + 1, 1, color);
  }
}
const ink = "#140f32";
function landscape() {
  const sky = ctx.createLinearGradient(0, 0, 0, 190);
  ["#251750", "#64349b", "#de568f", "#ff9969", "#ffe19a"].forEach((c, i) =>
    sky.addColorStop(i / 4, c),
  );
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 480, 200);
  for (let i = 0; i < 90; i++) {
    const x = (i * 137) % 480,
      y = (i * i * 13) % 83;
    const r = i % 11 === 0 ? 1 : 0;
    rect(x - r, y, 1 + 2 * r, 1, "#ffd9ec");
    rect(x, y - r, 1, 1 + 2 * r, "#ffd9ec");
  }
  for (let i = -42; i <= 42; i++) {
    if (i > 0 && i % 7 < i / 12) continue;
    const w = Math.round(Math.sqrt(1764 - i * i));
    rect(362 - w, 100 + i, w * 2, 1, i < 4 ? "#fff7b0" : "#ffcc79");
  }
  for (let i = 0; i < 18; i++) {
    const x = ((i * 167 + 600 - time * 3) % 600) - 80,
      y = 58 + ((i * 31) % 69);
    rect(x, y, 38 + (i % 5) * 10, 2, "#ffa1a97a");
    rect(x + 14, y - 3, 21, 3, "#ffa1a97a");
  }
  for (let layer = 0; layer < 3; layer++) {
    for (let x = 0; x < 480; x += 2) {
      const u = x + time * [5, 13, 32][layer];
      const y = Math.floor(
        65 +
          layer * 19 +
          Math.abs((u % 160) - 80) * 0.49 +
          9 * Math.sin(u / 17) +
          3 * Math.sin(u / 5) +
          layer * 5,
      );
      rect(x, y + 26, 2, 200 - y, ["#aa4983", "#663673", "#332558"][layer]);
      if (layer === 2 && Math.floor(u / 2) % 5 === 0) {
        for (let j = 0; j < 11; j++)
          rect(x - (j >> 1), y + 10 + j * 2, 1 + (j >> 1) * 2, 2, "#332558");
      }
    }
  }
  rect(0, 190, 480, 50, ink);
  rect(0, 190, 480, 3, "#ffd99e");
  rect(0, 193, 480, 4, "#ff796c");
  for (let i = 0; i < 22; i++) {
    const x = i * 24 - ((time * 138) % 24);
    rect(x, 193, 2, 4, ink);
    rect(x, 199, 22, 6, "#59305d");
    rect(x + 4, 207, 20, 5, "#37234e");
    rect(x, 214, 12, 4, "#271d42");
  }
}
function draw() {
  landscape();
  const finish = position(60) - 12;
  if (finish < 480) {
    rect(finish, 90, 3, 100, "white");
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 4; j++)
        rect(finish + 3 + i * 6, 90 + j * 6, 6, 6, (i + j) % 2 ? ink : "white");
  }
  for (const s of course) {
    const x = position(s);
    if (broken.has(s) || x < -26 || x > 480) continue;
    for (let n = 0; n < (walls.has(s) ? 3 : 1); n++) {
      const y = 164 - n * 26;
      rect(x, y, 26, 26, ink);
      rect(x + 2, y + 2, 22, 22, "#ff7339");
      rect(x + 2, y + 2, 22, 2, "#ffda75");
      rect(x + 5, y + 5, 16, 16, "#a83140");
      for (let j = 0; j < 7; j++) {
        rect(x + 5 + j * 2, y + 5 + j * 2, 4, 4, "#ffae44");
        rect(x + 17 - j * 2, y + 5 + j * 2, 4, 4, "#ffae44");
      }
    }
  }
  const age = time - burst;
  if (age < 0.42)
    for (let i = 0; i < 24; i++)
      rect(
        impact + 10 + age * 115 * Math.cos(i),
        175 + age * 135 * Math.sin(i) - age * 80 + age * age * 220,
        4,
        4,
        i % 2 ? "#ffaf31" : "#fff9ad",
      );
  if (shot >= 0) {
    rect(shot - 26, 176, 18, 4, "orange");
    rect(shot - 14, 174, 12, 8, "white");
    rect(shot - 4, 175, 5, 6, "#ff463c");
  }
  const y = 178 - height();
  for (let i = 0; i < 4; i++)
    rect(40 + i * 5, y - 6 + i * 4, 34 - i * 5, 2, "#51ffe3aa");
  disk(80, y, 12, ink);
  disk(80, y, 10, "#0e99b3");
  disk(79, y - 2, 8, "#45ffe1");
  for (let i = -8; i <= 8; i++) {
    const a = time * 11.5;
    rect(79 + i * Math.cos(a), y - 1 + i * Math.sin(a), 3, 3, "#08728f");
  }
  rect(74, y - 6, 5, 3, "white");
}
function loop(now: number) {
  let dt = Math.min(0.1, (now - previous) / 1000);
  previous = now;
  if (mode.value === "run") {
    while (dt > 0 && mode.value === "run") {
      const step = Math.min(dt, 1 / 120);
      update(step);
      dt -= step;
    }
    draw();
  }
  frame = requestAnimationFrame(loop);
}
onMounted(() => {
  ctx = screen.value!.getContext("2d")!;
  draw();
  frame = requestAnimationFrame(loop);
  window.addEventListener("keydown", key);
  window.addEventListener("blur", pause);
});
onUnmounted(() => {
  cancelAnimationFrame(frame);
  window.removeEventListener("keydown", key);
  window.removeEventListener("blur", pause);
});
</script>

<template>
  <main class="rush">
    <section>
      <header>
        <strong>❯❯ ROLL <i>RUSH</i></strong>
        <b>{{ distance }} <small>/ 600 m</small></b>
        <button
          aria-label="일시 정지"
          :disabled="mode !== 'run'"
          @click="pause"
        >
          Ⅱ
        </button>
      </header>
      <div class="track">
        <div :style="{ width: distance / 6 + '%' }"></div>
      </div>
      <article>
        <canvas ref="screen" width="480" height="240"></canvas>
        <div v-if="mode !== 'run'" class="message">
          <div>
            {{
              {
                ready: "SUNSET VALLEY",
                pause: "PAUSED",
                lost: "GAME OVER",
                won: "FINISH!",
              }[mode]
            }}
          </div>
          <p v-if="mode === 'ready'">60초 동안 달려 결승선을 통과하세요</p>
          <p v-else-if="mode === 'lost'">
            {{ distance }} m · 높은 벽에는 미사일을 쏘세요
          </p>
          <p v-else-if="mode === 'won'">600 m 완주 성공!</p>
          <button @click="start">
            ▶
            {{
              mode === "ready"
                ? "시작하기"
                : mode === "pause"
                  ? "계속하기"
                  : "다시 달리기"
            }}
          </button>
        </div>
      </article>
      <footer>
        <button :disabled="mode !== 'run'" @pointerdown.prevent="action(false)">
          ↑ 점프 <kbd>SPACE</kbd>
        </button>
        <button :disabled="mode !== 'run'" @pointerdown.prevent="action(true)">
          ➤ 미사일 <kbd>{{ cooldown ? cooldown.toFixed(1) + "s" : "X" }}</kbd>
        </button>
      </footer>
      <aside>
        낮은 상자는 점프하거나 쏴서 파괴하세요. 높은 벽은 미사일로만 통과할 수
        있어요.
      </aside>
    </section>
  </main>
</template>

<style scoped>
.rush {
  position: fixed;
  inset: 0;
  overflow: auto;
  display: flex;
  background: radial-gradient(ellipse at center, #30204b, #0e0b1d 76%);
  color: white;
  text-align: center;
  font-family: system-ui, sans-serif;
}
section {
  width: min(94vw, 960px, 146vh);
  margin: auto;
  padding: 12px 0;
}
header,
footer {
  display: flex;
  align-items: center;
  gap: 14px;
}
strong,
.message div {
  font:
    italic 1000 clamp(18px, 3vw, 32px)/1 Arial,
    sans-serif;
  letter-spacing: -1px;
}
strong {
  margin-right: auto;
}
i,
b {
  color: #63ffe0;
}
small,
aside {
  color: #c4b8db;
}
.track {
  margin: 12px 0;
  background: #392d50;
  height: 5px;
}
.track div {
  background: #63ffe0;
  height: 100%;
}
article {
  position: relative;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 0 0 2px #493669;
}
canvas {
  display: block;
  width: 100%;
  image-rendering: pixelated;
}
.message {
  position: absolute;
  top: 32%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 100%;
  text-shadow: 0 2px 4px #421746;
}
.message div {
  font-size: min(6vw, 9vh, 64px);
  text-shadow:
    0 3px #ed487a,
    0 6px #45164d;
}
p {
  margin: min(2vw, 18px) 0;
  font-size: clamp(12px, 2vw, 18px);
  font-weight: bold;
}
button {
  background: #2d2346;
  border: 1px solid #52406e;
  color: white;
  font: bold 16px system-ui;
  padding: 7px 14px;
  touch-action: manipulation;
  user-select: none;
}
button:enabled:active {
  transform: translateY(3px);
}
.message button {
  background: #61ffe1;
  color: #15112b;
  box-shadow: 0 4px #168894;
  padding: 8px 24px;
}
footer {
  margin: 18px 0 12px;
}
footer button {
  flex: 1;
  padding: 12px 0;
  color: #61ffe1;
}
footer button:last-child {
  color: #ffb067;
}
kbd {
  margin-left: 8px;
  background: #171129;
  color: white;
  border-radius: 5px;
  padding: 4px 8px;
  font-size: 12px;
}
aside {
  font-size: 13px;
}
</style>
