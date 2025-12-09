import { fileURLToPath, URL } from "node:url";

import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import AutoImport from "unplugin-auto-import/vite";
import Components from "unplugin-vue-components/vite";
import { ElementPlusResolver } from "unplugin-vue-components/resolvers";
import postcssPxtoRem from "postcss-pxtorem";
import pxToViewport from "postcss-px-to-viewport-8-plugin";

export default defineConfig({
  plugins: [
    AutoImport({
      resolvers: [ElementPlusResolver()],
    }),
    Components({
      resolvers: [ElementPlusResolver()],
    }),
    vue(),
  ],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  // 配置代理
  server: {
    proxy: {
      "/api": {
        target: "http://127.0.0.1:1200/api", // 后端API接口
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
      "/wx_api": {
        target: "https://qyapi.weixin.qq.com/cgi-bin/", // 企业微信API接口
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/wx_api/, ""),
      },
    },
  },
  css: {
    postcss: {
      plugins: [
        pxToViewport({
          viewportWidth: 600, // 设计稿宽度 (通常是 375 或 750)
          unitToConvert: "px",
          unitPrecision: 5,
          propList: ["*"],
        }),
      ],
    },
  },
});
