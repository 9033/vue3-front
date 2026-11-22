<script setup lang="ts">
import { computed, InputHTMLAttributes, ref } from "vue";

const n = ref(0);
const fn = () => {
  return +n.value + 100;
};
const t = computed(
  () => {
    return fn();
  },
  {
    // onTrack(e) {
    //   // count.value가 의존성으로 추적될 때 트리거됨
    //   debugger;
    // },
    // onTrigger(e) {
    //   // count.value가 변경될 때 트리거됨
    //   debugger;
    // },
  },
);

// ref가 아닌 let인 경우 갱신이 안됨
// let l = 0;
// const l_computed = computed(() => l + 100);

// 원본 값 저장
const o = {
  // version: 0,
  value: 0,
};
// 윈본 값 의 구분 키
const KEY_o = "o";

// 구독 혹은 의존을 기록
const dep: Record<any, Set<any>> = {};
let dep_key: null | string = null;

// 원본 값의 프록시 객체
const oo = new Proxy(o, {
  get(target, p, receiver) {
    if (p !== "value") {
      return Reflect.get(target, p, receiver);
    }
    // debugger;
    if (dep_key !== null) {
      if (!dep[dep_key].has(KEY_o)) {
        dep[dep_key].add(KEY_o);
      }
    }
    // Reflect.set(target, p, fn());
    return Reflect.get(target, p, receiver);
  },
  set(target, p, newValue) {
    if (p !== "value") {
      return Reflect.set(target, p, newValue);
    }
    const r = Reflect.set(target, p, newValue);
    // target.version++;
    // debugger;
    // console.log("o.value", o.value);
    // debugger;
    for (const k of Object.keys(dep)) {
      if (dep[k].has(KEY_o)) {
        if (k === "oo_com") oo_com.notify = true; // you need re-compute
      }
    }
    // oo_com.notify = true; // you need re-compute
    return r;
  },
});

const com = (fn: any) => {
  // if (typeof fn === "function") return fn();
  // return fn;
  // const r = {
  //   value: null,
  // };
  const rProxy = new Proxy<{
    notify: boolean;
    value: any;
  }>(
    {
      notify: true, // 초기값을 true로 설정해서 처음에 값을 업데이트 하게 함
      value: undefined,
    },
    {
      get(target, p, receiver) {
        if (dep_key === null) {
          dep_key = "oo_com";
        }
        if (!dep[dep_key]) {
          dep[dep_key] = new Set();
        }
        // debugger;
        if (p === "value" && target.notify) {
          Reflect.set(target, p, fn());
          target.notify = false;
        }
        const r = Reflect.get(target, p, receiver);
        // console.log("oo_com.value", target.value);
        return r;
      },
      // set(target, p, newValue) {
      //   return Reflect.set(target, p, newValue);
      // },
      // set(target, p, newValue) {
      //   const r = Reflect.set(target, p, fn());
      //   console.log("oo_com.value", oo_com.value);
      //   return r;
      // },
    },
  );
  return rProxy;
};

const aaaa = ref<HTMLInputElement>();

const ch: InputHTMLAttributes["onChange"] = (e: Event) => {
  // debugger;
  const input = e.target as HTMLInputElement;
  const v = input["value"];
  oo.value = +v;
  // aaaa.value.$el.value = oo_com.value; // 안됨

  // aaaa.value!.value = oo_com.value; // 됨

  const el = document.querySelector(
    "#app > div > div:nth-child(2) > label:nth-child(3) > input",
  ) as HTMLInputElement;

  // el.setAttribute("value", oo_com.value); // 안됨
  el.value = oo_com.value; // 됨
  // console.log(el?.getAttribute("value"));
  console.log(el?.value, aaaa.value?.value);
  // debugger;
  // (aaaa.value as Element).setAttribute("value", oo_com.value);
  // console.log(dep);
};

const oo_com = com(() => oo.value + 100);

// const l_computed = computed(() => l + 10);
</script>

<template>
  <div>
    <label>
      number only
      <input v-model="n" type="number" />
    </label>
    <br />
    <label>
      computed (n + 100)
      <input v-model="t" readonly />
    </label>
  </div>
  <!-- <div>
    <label>
      number only
      <input v-model="l" type="number" />
    </label>
    <br />
    <label>
      computed (n + 100)
      <input v-model="l_computed" readonly />
    </label>
  </div> -->
  <div>
    <label>
      number only
      <input type="number" :value="oo.value" @change="ch" />
    </label>
    <br />
    <label>
      computed (n + 100)
      <input id="aaaa" ref="aaaa" :value="oo_com.value" readonly />
    </label>
  </div>
</template>
