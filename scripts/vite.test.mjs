import { deepStrictEqual, strictEqual, throws } from "node:assert/strict"

import { test, vi } from "vite-plus/test"

import config from "../vite.config.ts"

test("开发服务端口遵循 PORT，空值使用 5173", () => {
    const development = () => config({ command: "serve", mode: "development" }).server
    const getPort = () => development().port

    vi.stubEnv("PORT", "invalid")
    strictEqual(config({ command: "serve", mode: "test" }).server.port, undefined)

    vi.stubEnv("VITEST", undefined)
    vi.stubEnv("PORT", undefined)
    strictEqual(getPort(), 5173)
    strictEqual(development().open, true)

    for (const [value, expected] of [
        ["  ", 5173],
        ["1", 1],
        [" 5174 ", 5174],
        ["65535", 65535],
    ]) {
        vi.stubEnv("PORT", value)
        strictEqual(getPort(), expected)
    }

    for (const value of ["0", "-1", "65536", "1.5", "abc"]) {
        vi.stubEnv("PORT", value)
        throws(getPort, /PORT 必须是 1 到 65535 之间的整数/)
    }

    const preview = config({ command: "serve", mode: "production", isPreview: true })
    strictEqual(preview.server.port, undefined)
    strictEqual(preview.preview.open, false)
    deepStrictEqual(config({ command: "build", mode: "production" }).build.target, ["chrome111", "edge111", "firefox128", "safari16.4"])
})

test("全量检查启用类型感知、类型诊断和严格警告，生成任务不读取缓存", () => {
    const { lint, run } = config({ command: "build", mode: "production" })

    strictEqual(lint.options.typeAware, true)
    strictEqual(lint.options.typeCheck, true)
    strictEqual(lint.options.denyWarnings, true)
    strictEqual(run.tasks.verify.cache, false)
})

test("删除路由时清除旧模块缓存，其他模块仍参与热更新", () => {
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
