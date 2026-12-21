import { createElement } from "react"
import { renderToString } from "react-dom/server"

import { deepStrictEqual, rejects, strictEqual } from "node:assert/strict"
import { test } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { MemoryRouter, useRoutes } from "react-router"
import { runnerImport } from "vite"

import { getAuthRedirect } from "../utils/authRedirect.ts"

const origin = "https://example.invalid"

const config = {
    configFile: false,
    envDir: false,
    resolve: { alias: { "@": process.cwd() } },
    define: { "import.meta.env.VITE_API_ORIGIN": JSON.stringify(origin) },
}

const key = ["get-account", undefined]

await test("管理员布局渲染用户管理子路由，普通用户不能看到子页面", async t => {
    const {
        module: { default: AdminLayout },
    } = await runnerImport("./app/(auth)/(admin)/layout.tsx", config)
    const client = new QueryClient()
    t.after(() => client.clear())

    function Routes() {
        return useRoutes([{ Component: AdminLayout, children: [{ path: "user", element: "用户管理" }] }])
    }

    function render(role) {
        client.setQueryData(key, { role })
        return renderToString(createElement(QueryClientProvider, { client }, createElement(MemoryRouter, { initialEntries: ["/user"] }, createElement(Routes))))
    }

    strictEqual(render("Admin"), "用户管理")
    strictEqual(render("User"), "")
})

await test("登录回跳保留查询串和锚点，并拒绝站外地址和登录页循环", () => {
    const target = "/user?tab=1&filter=a%2Bb#details"
    const redirect = (path, signedIn) => getAuthRedirect({ location: new URL(path, origin), signedIn, origin })
    const login = redirect(target, false)

    strictEqual(redirect(login, false), null)
    strictEqual(redirect(login, true), target)
    strictEqual(redirect(target, true), null)

    for (const from of ["//example.org", "https://example.org/", "/\\example.org", "/login/", "/user/../login?from=/"])
        strictEqual(redirect(`/login?${new URLSearchParams({ from })}`, true), "/")
})

await test("登录以新凭据复查账户，只有有效账户才能触发成功回调", async t => {
    const {
        module: { useLogin },
    } = await runnerImport("./hooks/useLogin.ts", config)
    const client = new QueryClient()

    const account = { id: "1", username: "sample", role: "Admin", token: "test-session" }

    const successes = []

    let mutateAsync

    function Login() {
        const mutation = useLogin({ onSuccess: data => successes.push(data.id) }, client)
        mutateAsync = mutation.mutateAsync
        return null
    }

    renderToString(createElement(Login))
    globalThis.document = { cookie: "" }
    globalThis.message = { open: t.mock.fn(), destroy: t.mock.fn(), error: t.mock.fn() }

    t.after(() => {
        client.clear()
        delete globalThis.document
        delete globalThis.message
    })

    let response

    const params = { usernameOrPhone: " sample ", code: " 0123a " }

    t.mock.method(globalThis, "fetch", async (url, init) => {
        if (url.pathname === "/auth/login") {
            strictEqual(init.headers.has("Authorization"), false)
            deepStrictEqual(JSON.parse(init.body), { usernameOrPhone: "sample", code: "0123a" })
            return Response.json({ success: true, data: account })
        }

        strictEqual(url.pathname, "/auth/account")
        strictEqual(init.headers.get("Authorization"), "Bearer test-session")
        return response
    })

    for (response of [
        Response.json({ success: false }, { status: 503 }),
        new Response(null, { status: 401 }),
        Response.json({ success: false, code: "302" }),
        Response.json({ success: true, data: null }),
        Response.json({ success: true, data: {} }),
    ]) {
        globalThis.document.cookie = ""
        client.setQueryData(key, null)
        await rejects(mutateAsync(params))
        strictEqual(client.getQueryData(key), null)
    }

    deepStrictEqual(successes, [])

    strictEqual(
        message.open.mock.calls.some(call => call.arguments[0].type === "success"),
        false,
    )

    globalThis.document.cookie = ""
    response = Response.json({ success: true, data: account })
    await mutateAsync(params)
    deepStrictEqual(successes, [account.id])
    deepStrictEqual(client.getQueryData(key), account)
})
