// @ts-check

import { mkdir, readFile, writeFile } from "node:fs/promises"
import { createRequire } from "node:module"
import { join, resolve } from "node:path"

import browserslist from "browserslist"
import compat from "core-js-compat"

const require = createRequire(import.meta.url)
const projectRoot = resolve(import.meta.dirname, "..")
const outputDirectory = join(projectRoot, "generated")
const outputPath = join(outputDirectory, "polyfills.ts")
const { version } = require("core-js/package.json")

export async function generatePolyfills() {
    const targets = browserslist.loadConfig({ path: projectRoot, env: "production" })

    if (!targets) throw new Error("未找到 Browserslist 配置")

    const { list } = compat({
        modules: ["core-js/stable"],
        targets,
        version,
    })

    const modules = list.toSorted()

    const content = [
        "// 本文件由 scripts/generatePolyfills.mjs 自动生成，请勿手动修改。",
        ...modules.map(moduleName => `import "core-js/modules/${moduleName}.js"`),
        "",
    ].join("\n")

    const previous = await readFile(outputPath, "utf8").catch(error => {
        if (error.code !== "ENOENT") throw error
    })

    // 类型检查可能与开发服务并行，重复写入会触发 Vite 整页刷新。
    if (previous !== content) {
        await mkdir(outputDirectory, { recursive: true })
        await writeFile(outputPath, content, "utf8")
    }

    console.log(`${targets.join(", ")} 需要 ${modules.length} 个 polyfill 模块。`)
}

if (import.meta.main) await generatePolyfills()
