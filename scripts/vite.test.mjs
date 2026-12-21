import { deepStrictEqual, strictEqual, throws } from "node:assert/strict"
import { test } from "node:test"

import config from "../vite.config.ts"

await test("开发服务端口遵循 PORT，空值使用 5173", t => {
    const originalPort = process.env.PORT

    t.after(() => {
        if (originalPort === undefined) delete process.env.PORT
        else process.env.PORT = originalPort
    })

    const getPort = () => config({ command: "serve", mode: "development" }).server.port

    delete process.env.PORT
    strictEqual(getPort(), 5173)

    for (const [value, expected] of [
        ["  ", 5173],
        ["1", 1],
        [" 5174 ", 5174],
        ["65535", 65535],
    ]) {
        process.env.PORT = value
        strictEqual(getPort(), expected)
    }

    for (const value of ["0", "-1", "65536", "1.5", "abc"]) {
        process.env.PORT = value
        throws(getPort, /PORT 必须是 1 到 65535 之间的整数/)
    }
})

await test("删除路由时清除旧模块缓存，其他模块仍参与热更新", () => {
    const { plugins } = config({ command: "serve", mode: "development" })
    const plugin = plugins.find(item => item.name === "sdrr:route-removal")

    const invalidated = []

    const context = { environment: { moduleGraph: { invalidateModule: mod => invalidated.push(mod) } } }

    const route = { importers: new Set([{ url: "/components/Router.tsx" }]) }

    const style = { importers: new Set([{ url: "/index.tsx" }]) }

    const modules = [route, style]

    strictEqual(plugin.hotUpdate.call(context, { type: "update", modules }), undefined)
    deepStrictEqual(plugin.hotUpdate.call(context, { type: "delete", modules }), [style])
    deepStrictEqual(invalidated, [route])
})
