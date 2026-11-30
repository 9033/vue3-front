<script setup lang="ts">
import { onBeforeUnmount, onMounted, shallowRef } from "vue";

const Width = 300;
const Height = 100;

const s = shallowRef<HTMLCanvasElement>();
let hAniFrame: number | null = null;
let beforeT: undefined | number;
// const r = ref();

const props = withDefaults(defineProps<{ speed?: number }>(), { speed: 0 });

class Square {
  x: number = 0;
  y: number = 0;
  size: number = 10;
  speed: number = 1;
  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }
  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = "white";
    ctx.fillRect(this.x, this.y, this.size, this.size);
  }
}

const sq = [new Square(0, Height / 2 - 5)];

const drawSpeed = (timestamp: DOMHighResTimeStamp) => {
  const ctx = s.value?.getContext("2d");
  if (ctx) {
    // 탭이 비활성화된 동안의 시간이 한 프레임에 누적되지 않게 합니다.
    const deltaT = Math.min(timestamp - (beforeT ?? timestamp), 32);
    // r.value = deltaT;
    beforeT = timestamp;

    // ctx.fillStyle = "black";
    ctx.clearRect(0, 0, Width, Height);

    sq.forEach((s) => {
      s.x += (s.speed * deltaT * props.speed) / 20;
      if (s.x > Width) s.x = -s.size;
      else if (s.x < -s.size) s.x = Width;
    });

    sq.forEach((s) => s.draw(ctx));
  }
  hAniFrame = requestAnimationFrame(drawSpeed);
};
onMounted(() => {
  hAniFrame = requestAnimationFrame(drawSpeed);
});
onBeforeUnmount(() => {
  if (hAniFrame !== null) {
    cancelAnimationFrame(hAniFrame);
  }
});
</script>
<style lang="scss" scoped>
canvas {
  outline: 1px black solid;
  width: v-bind(Width + "px");
  height: v-bind(Height + "px");
  background-color: black;
}
</style>
<template>
  <!-- <div>
    {{ speed }}
  </div> -->
  <!-- <div>
    {{ r }}
  </div> -->
  <div>
    <canvas ref="s" :height="Height" :width="Width" />
  </div>
</template>
