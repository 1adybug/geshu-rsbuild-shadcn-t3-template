/// <reference types="vite/client" />
/// <reference types="vite-plugin-svgr/client" />

interface ImportMetaEnv {
    readonly VITE_API_ORIGIN?: string
    readonly VITE_API_PREFIX?: string
    readonly VITE_COOKIE_PREFIX?: string
}
