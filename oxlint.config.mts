import { defineConfig } from "@luzixu/oxlint"

export default defineConfig({
    projectDir: import.meta.dirname,
    directories: {
        node: ["scripts/**", "*.config.{js,mjs,cjs,ts,mts,cts}"],
    },
    ignores: ["generated/**", "components/Router.tsx"],
})
