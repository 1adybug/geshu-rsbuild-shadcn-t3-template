import { useId } from "react"

import { createUseMutation } from "@luzixu/tanstack-query"

import { getAccount } from "@/apis/getAccount"
import { login } from "@/apis/login"

import { accountQueryKey } from "@/constants"

import { cookieStorage } from "@/utils/cookieStorage"
import { SessionExpiredError } from "@/utils/request"
import { toast } from "@/utils/toast"

export const useLogin = createUseMutation(() => {
    const key = useId()

    return {
        mutationFn: login,
        onMutate() {
            toast.loading("登录中...", { id: key })
        },
        async onSuccess(data, variables, onMutateResult, context) {
            if (!data?.token?.trim()) {
                const error = new Error("未获取到登录凭据，请重新登录")
                toast.error(error.message)
                throw error
            }

            cookieStorage.setItem("token", data.token)

            // 强制复查新凭据，让路由和成功提示依据同一份账户数据。
            const account = await context.client.query({ queryKey: accountQueryKey, queryFn: getAccount, staleTime: 0 })

            if (!account) {
                const error = new SessionExpiredError()
                toast.error(error.message)
                throw error
            }

            toast.success("登录成功", { id: key })
        },
        onError() {
            toast.dismiss(key)
        },
    }
})
