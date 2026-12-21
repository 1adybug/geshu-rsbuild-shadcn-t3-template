import type { FC, ReactNode } from "react"

import { Navigate, useLocation } from "react-router"

import { Button } from "@/components/ui/button"

import { useGetAccount } from "@/hooks/useGetAccount"

import { getAuthRedirect } from "@/utils/authRedirect"

export interface AuthProps {
    children?: ReactNode
}

export const Auth: FC<AuthProps> = ({ children }) => {
    const location = useLocation()
    const { data, isPending, isPaused, isError, isFetching, refetch } = useGetAccount()

    if (isError || isPaused) {
        return (
            <main className="grid min-h-full place-content-center justify-items-center gap-4 p-6 text-center">
                <title>无法确认登录状态</title>
                <h1 className="text-xl font-semibold">无法确认登录状态</h1>
                <p role="alert">{isPaused ? "网络已断开，请检查网络连接。" : "暂时无法获取账户信息，请稍后重试。"}</p>
                <Button className="min-h-12" size="lg" disabled={isFetching} aria-busy={isFetching} onClick={() => void refetch()}>
                    {isFetching ? "正在重试…" : "重新尝试"}
                </Button>
            </main>
        )
    }

    if (isPending) {
        return (
            <main className="grid min-h-full place-content-center">
                <title>正在确认登录状态</title>
                <h1 className="text-base">
                    <output>正在确认登录状态…</output>
                </h1>
            </main>
        )
    }

    const redirect = getAuthRedirect({ location, signedIn: !!data, origin: window.location.origin })
    return redirect ? <Navigate to={redirect} replace /> : children
}
