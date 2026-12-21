import { syncRouter } from "@luzixu/react-router-cli"

import "./generatePolyfills.mjs"

// 独立执行类型检查时，Vite 尚未生成路由。
await syncRouter()
