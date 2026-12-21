import fmt from "@luzixu/oxfmt"
import { defineConfig as defineLintConfig } from "@luzixu/oxlint"
import { sdrrVitePlugin } from "@luzixu/react-router-cli/vite"
import react from "@vitejs/plugin-react"
import svgr from "vite-plugin-svgr"
import { defineConfig } from "vite-plus"

import { generatePolyfills } from "./scripts/generatePolyfills.mjs"

const lint = defineLintConfig({
    projectDir: import.meta.dirname,
    directories: {
        node: ["scripts/**", "*.config.{js,mjs,cjs,ts,mts,cts}"],
    },
})

function getDevelopmentPort() {
    const value = process.env.PORT?.trim()
    if (!value) return 5173

    const port = Number(value)

    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error(`PORT 必须是 1 到 65535 之间的整数，当前值为 ${JSON.stringify(value)}`)

    return port
}

export default defineConfig(({ command, isPreview }) => ({
    lint: {
        ...lint,
        options: { ...lint.options, denyWarnings: true },
    },
    fmt: {
        ...fmt,
        sortPackageJson: false,
        sortTailwindcss: { config: "./tailwind.config.ts" },
        ignorePatterns: [
            "/public/",
            "/dist/",
            "/build/",
            "/generated/",
            "/components/Router.tsx",
            "/.vscode/",
            "/.agent/",
            "/.agents/",
            "/.cursor/",
            "/AGENTS.md",
            "/pnpm-workspace.yaml",
            "/pnpm-lock.yaml",
            "/package-lock.json",
        ],
    },
    test: {
        env: {
            VITE_API_ORIGIN: "https://example.invalid",
            VITE_API_PREFIX: "",
            VITE_COOKIE_PREFIX: "",
        },
        unstubGlobals: true,
        unstubEnvs: true,
    },
    run: {
        tasks: {
            polyfills: {
                command: "node scripts/generatePolyfills.mjs",
                cache: false,
            },
            verify: {
                // 路由表不纳入 Git，需显式检查类型。导入顺序和排版由路由生成器管理。
                command: "node scripts/prepareTypecheck.mjs && vp check --deny-warnings && vp check --no-fmt --no-lint components/Router.tsx",
                cache: false,
            },
            fg: {
                command: 'vp fmt && git add . && git commit -m "feat: format"',
                cache: false,
            },
        },
    },
    staged: {
        "*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}": [
            "vp lint --fix --no-error-on-unmatched-pattern",
            "vp fmt --no-error-on-unmatched-pattern",
            "vp lint --deny-warnings --no-error-on-unmatched-pattern",
        ],
        "!(*.{js,jsx,mjs,cjs,ts,tsx,mts,cts})": "vp fmt --no-error-on-unmatched-pattern",
    },
    plugins: [
        react({ compiler: true }),
        svgr(),
        { name: "generate-polyfills", buildStart: generatePolyfills },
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
        open: true,
        // Vitest 同样以 serve 加载配置，但不监听开发端口。
        port: command === "serve" && !isPreview && process.env.VITEST !== "true" ? getDevelopmentPort() : undefined,
    },
    preview: {
        open: false,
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
