<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, shallowRef } from "vue";
import Stream from "../components/Stream.vue";

const c = shallowRef<HTMLCanvasElement | undefined | null>(null);

let hAniFrame: number | null = null;

let recXY = {
  x: 200,
  y: 1000,
};

const streamSpeed = ref<number>(1);

// const frameRate = ref<number>();

const size = 100;
const gravity = 0.003;
const jumpSpeed = 1.1;
let velocityY = 0;
let beforeT: undefined | number;
let jumpSoundPending = false;
let audioContext: AudioContext | undefined;

const jump = () => {
  velocityY = -jumpSpeed;
  jumpSoundPending = true;

  // 브라우저가 오디오 재생을 허용하도록 클릭 이벤트 안에서 활성화합니다.
  if (typeof AudioContext === "undefined") return;
  audioContext ??= new AudioContext();
  if (audioContext.state !== "running") {
    void audioContext.resume().catch(() => undefined);
  }
};

const playJumpSound = () => {
  if (!audioContext) return;

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const startTime = audioContext.currentTime;
  const endTime = startTime + 0.12;

  oscillator.type = "sine";
  oscillator.frequency.value = 440;
  gain.gain.setValueAtTime(0, startTime);
  gain.gain.linearRampToValueAtTime(0.15, startTime + 0.01);
  gain.gain.linearRampToValueAtTime(0, endTime);

  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.onended = () => {
    oscillator.disconnect();
    gain.disconnect();
  };
  oscillator.start(startTime);
  oscillator.stop(endTime);
};

// 배경 - 검은색으로 칠함
const drawBack = () => {
  const ctx = c.value?.getContext("2d");
  if (ctx) {
    // ctx.fillStyle = "black";
    ctx.clearRect(0, 0, 500, 1000);
  }
};

const drawFn = async (timestamp: DOMHighResTimeStamp) => {
  // 탭이 비활성화된 동안의 시간이 한 프레임에 누적되지 않게 합니다.
  const deltaT = Math.min(timestamp - (beforeT ?? timestamp), 32);
  // frameRate.value = 1000 / deltaT;
  beforeT = timestamp;
  const floorY = (c.value?.height ?? 1000) - size;
  const nextY = recXY.y + velocityY * deltaT + (gravity * deltaT ** 2) / 2;
  recXY.y = Math.max(0, Math.min(floorY, nextY));
  velocityY += gravity * deltaT;
  if (nextY < 0 || nextY >= floorY) {
    velocityY = 0;
  }
  drawBack();
  drawRec();
};

// 사각형 이동
const moveRec = (timestamp: DOMHighResTimeStamp) => {
  if (jumpSoundPending) {
    jumpSoundPending = false;
    playJumpSound();
  }
  drawFn(timestamp);
  hAniFrame = requestAnimationFrame(moveRec);
};

// 사각형 - 흰색으로 칠함
const drawRec = () => {
  const ctx = c.value?.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "white";
    ctx.fillRect(recXY.x, recXY.y, size, size);
  }
};

onMounted(() => {
  hAniFrame = requestAnimationFrame(moveRec);
});

onBeforeUnmount(() => {
  if (hAniFrame !== null) {
    cancelAnimationFrame(hAniFrame);
  }
  if (audioContext) {
    void audioContext.close();
  }
});
</script>
<style lang="css" scoped>
canvas {
  outline: 1px black solid;
  width: 500px;
  height: 1000px;
  background-color: black;
}
</style>
<template>
  <!-- <div>{{ frameRate }}</div> -->
  <div>
    <label>
      <input type="range" v-model.number="streamSpeed" min="0" max="10" />
      속도
    </label>
  </div>
  <div>
    <Stream :speed="streamSpeed" />
  </div>
  <div>
    <canvas id="c" ref="c" height="1000" width="500" @mousedown="jump" />
  </div>
</template>
