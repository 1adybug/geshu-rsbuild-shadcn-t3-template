import { sdrrVitePlugin } from "@luzixu/react-router-cli/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import svgr from "vite-plugin-svgr"

function getDevelopmentPort() {
    const value = process.env.PORT?.trim()
    if (!value) return 5173

    const port = Number(value)

    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error(`PORT 必须是 1 到 65535 之间的整数，当前值为 ${JSON.stringify(value)}`)

    return port
}

export default defineConfig(({ command, isPreview }) => ({
    plugins: [
        react({ compiler: true }),
        svgr(),
        sdrrVitePlugin(),
        {
            name: "sdrr:route-removal",
            hotUpdate({ type, modules }) {
                if (type !== "delete") return

                // 路由删除由 sdrr 重新生成路由表后刷新，避免热更新先请求已删除的模块。
                return modules.filter(mod => {
                    if (![...mod.importers].some(importer => importer.url === "/components/Router.tsx")) return true

                    this.environment.moduleGraph.invalidateModule(mod)
                    return false
                })
            },
        },
    ],
    resolve: {
        alias: { "@": import.meta.dirname },
    },
    server: {
        port: command === "serve" && !isPreview ? getDevelopmentPort() : undefined,
    },
    build: {
        target: "chrome102",
        rolldownOptions: {
            output: {
                codeSplitting: {
                    groups: [
                        { name: "polyfills", test: /node_modules[\\/]core-js[\\/]/ },
                        { name: "framework", test: /node_modules[\\/](react|react-dom|react-router|scheduler|@tanstack)[\\/]/ },
                    ],
                },
            },
        },
    },
}))
