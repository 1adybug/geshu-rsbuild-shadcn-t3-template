import type { Account } from "@/apis/login"

import { accountQueryKey, queryClient } from "@/constants"

import { cookieStorage } from "./cookieStorage"

export function logout() {
    cookieStorage.removeItem("token")
    queryClient.setQueryData<Account | null>(accountQueryKey, null)
}
