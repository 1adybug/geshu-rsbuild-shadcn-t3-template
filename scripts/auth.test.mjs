import { createElement } from "react"
import { renderToString } from "react-dom/server"

import { deepStrictEqual, rejects, strictEqual } from "node:assert/strict"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { MemoryRouter, useRoutes } from "react-router"
import { test, vi } from "vite-plus/test"

import AdminLayout from "@/app/(auth)/(admin)/layout.tsx"

import { useLogin } from "@/hooks/useLogin.ts"

import { toast } from "@/utils/toast"

import { getAuthRedirect } from "../utils/authRedirect.ts"

vi.mock("@/utils/toast", () => ({ toast: { loading: vi.fn(), dismiss: vi.fn(), error: vi.fn(), success: vi.fn() } }))

const origin = "https://example.invalid"

const key = ["get-account", undefined]

test("管理员布局渲染用户管理子路由，普通用户不能看到子页面", ({ onTestFinished }) => {
    const client = new QueryClient()
    onTestFinished(() => client.clear())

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

test("登录回跳保留查询串和锚点，并拒绝站外地址和登录页循环", () => {
    const target = "/user?tab=1&filter=a%2Bb#details"
    const redirect = (path, signedIn) => getAuthRedirect({ location: new URL(path, origin), signedIn, origin })
    const login = redirect(target, false)

    strictEqual(redirect(login, false), null)
    strictEqual(redirect(login, true), target)
    strictEqual(redirect(target, true), null)

    for (const from of ["//example.org", "https://example.org/", "/\\example.org", "/login/", "/user/../login?from=/"])
        strictEqual(redirect(`/login?${new URLSearchParams({ from })}`, true), "/")
})

test("登录以新凭据复查账户，只有有效账户才能触发成功回调", async ({ onTestFinished }) => {
    const client = new QueryClient()
    onTestFinished(() => client.clear())

    const account = { id: "1", username: "sample", role: "Admin", token: "test-session" }

    const successes = []

    let mutateAsync

    function Login() {
        const mutation = useLogin({ onSuccess: data => successes.push(data.id) }, client)
        mutateAsync = mutation.mutateAsync
        return null
    }

    renderToString(createElement(Login))
    vi.stubGlobal("document", { cookie: "" })

    let response

    const params = { usernameOrPhone: " sample ", code: " 0123a " }

    vi.stubGlobal("fetch", async (url, init) => {
        strictEqual(url.origin, origin)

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

    strictEqual(toast.success.mock.calls.length, 0)

    globalThis.document.cookie = ""
    response = Response.json({ success: true, data: account })
    await mutateAsync(params)
    strictEqual(toast.success.mock.calls.length, 1)
    deepStrictEqual(successes, [account.id])
    deepStrictEqual(client.getQueryData(key), account)
})
