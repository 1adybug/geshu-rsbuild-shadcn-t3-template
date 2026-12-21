import { syncRouter } from "@luzixu/react-router-cli"

import { generatePolyfills } from "./generatePolyfills.mjs"

// vp check 不启动开发服务，不能依赖 Vite 插件生成文件。
await generatePolyfills()
await syncRouter()
