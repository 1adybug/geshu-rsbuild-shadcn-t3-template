import { createUseQuery } from "@luzixu/tanstack-query"

import { getAccount } from "@/apis/getAccount"

import { accountQueryKey } from "@/constants"

export const useGetAccount = createUseQuery({
    queryFn: getAccount,
    queryKey: accountQueryKey[0],
    staleTime: Infinity,
    gcTime: Infinity,
})
