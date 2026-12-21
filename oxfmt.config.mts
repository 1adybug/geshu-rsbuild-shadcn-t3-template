import base from "@luzixu/oxfmt"
import { defineConfig } from "oxfmt"

export default defineConfig({
    ...base,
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
})
