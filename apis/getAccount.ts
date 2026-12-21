import { cookieStorage } from "@/utils/cookieStorage"
import { request, SessionExpiredError } from "@/utils/request"

import { type Account, Role } from "./login"

export async function getAccount(): Promise<Account | null> {
    if (!cookieStorage.getItem("token")?.trim()) return null

    try {
        const response = await request<Account | null>("/auth/account", { hideError: true })

        if (response === null) {
            cookieStorage.removeItem("token")
            return null
        }

        if (!response?.id || !Object.values(Role).includes(response.role)) throw new Error("账户信息不完整")
        return response
    } catch (error) {
        if (error instanceof SessionExpiredError) return null
        throw error
    }
}
