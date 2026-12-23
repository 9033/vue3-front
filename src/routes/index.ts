import { RouteRecordRaw } from "vue-router";
/*
meta.defaultPageMargin 기본값: undefined
*/
const route = [];

route.push({
  name: "Roll Rush",
  path: "/roll-rush",
  meta: { defaultPageMargin: false },
  component: () => import("../pages/RollRush.vue"),
});

route.push({
  name: "First Page",
  path: "/first",
  component: () =>
    import(
      /* webpackChunkName: "FirstPage" */
      "../components/FirstPage.vue"
    ),
});

route.push({
  name: "stopPropagation",
  path: "/event",
  component: () =>
    import(
      /* webpackChunkName: "Event" */
      "../components/Event.vue"
    ),
});

route.push({
  name: "Yaml",
  path: "/yaml",
  component: () =>
    import(
      /* webpackChunkName: "Yaml" */
      "../components/Yaml.vue"
    ),
});

route.push({
  name: "Real estate",
  path: "/real-estate",
  component: () =>
    import(
      /* webpackChunkName: "RealEstate" */
      "../components/RealEstate.vue"
    ),
});

route.push({
  name: "Form With Tab",
  path: "/form-with-tab/:tabName?",
  component: () =>
    import(
      /* webpackChunkName: "FromWithTab" */
      "../components/FormWithTab.vue"
    ),
});

route.push({
  name: "Music",
  path: "/music",
  component: () =>
    import(
      /* webpackChunkName: "Music" */
      "../components/Music.vue"
    ),
});

route.push({
  name: "Car Budget",
  path: "/car-budget",
  component: () =>
    import(
      /* webpackChunkName: "CarBudget" */
      "../components/CarBudget.vue"
    ),
  meta: {
    defaultPageMargin: false,
  },
});

route.push({
  name: "Paik Nam-June",
  path: "/Paik-NamJune",
  component: () =>
    import(
      /* webpackChunkName: "PaikNamJune" */
      "../components/PaikNamJune.vue"
    ),
});

route.push({
  name: "Investing",
  path: "/invest",
  component: () =>
    import(
      /* webpackChunkName: "Trading" */
      "../components/Trading.vue"
    ),
});

route.push({
  name: "Genshin Impact",
  path: "/genshin-impact",
  component: () =>
    import(
      /* webpackChunkName: "GenshinImpact" */
      "../components/GenshinImpact.vue"
    ),
});

route.push({
  name: "store-tab-input",
  path: "/store-tab-input",
  component: () =>
    import(
      /* webpackChunkName: "storeTabs" */
      "../pages/Store.vue"
    ),
});

route.push({
  name: "profit",
  path: "/profit",
  component: () =>
    import(
      /* webpackChunkName: "Profit" */
      "../pages/profit/Profit.vue"
    ),
});

route.push({
  name: "wrapper",
  path: "/wrapper",
  component: () =>
    import(
      /* webpackChunkName: "Wrapper" */
      "../pages/expose/Wrapper.vue"
    ),
});

route.push({
  name: "wish",
  path: "/wish",
  component: () =>
    import(
      /* webpackChunkName: "Wish" */
      "../pages/genshin/Wish.vue"
    ),
});

route.push({
  name: "capture",
  path: "/capture",
  component: () =>
    import(
      /* webpackChunkName: "Wish" */
      "../pages/capture/Capture.vue"
    ),
});

route.push({
  name: "vue",
  path: "/vue",
  component: () =>
    import(
      /* webpackChunkName: "Vue.vue" */
      "../pages/Vue.vue"
    ),
});

route.push({
  name: "sound",
  path: "/sound",
  component: () =>
    import(
      /* webpackChunkName: "Sound.vue" */
      "../pages/Sound.vue"
    ),
});

// route.push({
//   name: 'Hello World',
//   path: '/hello-world',
//   component: () => import(
//     /* webpackChunkName: "HelloWorld" */
//     '../components/HelloWorld.vue'
//   )
// })

// go to the first route
route.push({
  path: "/",
  redirect: {
    // name: route.at(0)?.name,
    name: "First Page",
  },
});

export default route as RouteRecordRaw[];
