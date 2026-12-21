import { type FC, type ReactNode, useEffect } from "react"

import { StyleProvider } from "@ant-design/cssinjs"
import { QueryClientProvider } from "@tanstack/react-query"
import { ConfigProvider } from "antd"
import type { MessageInstance } from "antd/es/message/interface"
import useMessage from "antd/es/message/useMessage"
import zhCN from "antd/locale/zh_CN"
import dayjs from "dayjs"

import { queryClient } from "@/constants"

import "dayjs/locale/zh-cn"

dayjs.locale("zh-cn")

export interface RegistryProps {
    children?: ReactNode
}

declare global {
    var message: MessageInstance
}

export const Registry: FC<RegistryProps> = ({ children }) => {
    const [message, context] = useMessage()

    useEffect(() => void (globalThis.message = message), [message])

    return (
        <QueryClientProvider client={queryClient}>
            <StyleProvider hashPriority="high" layer>
                <ConfigProvider
                    locale={zhCN}
                    theme={{
                        token: {
                            fontFamily: "Inter Variable, Noto Sans SC Variable, sans-serif",
                            colorPrimary: "#155acd",
                            colorPrimaryHover: "#104cb4",
                            colorPrimaryActive: "#0c3c90",
                            colorPrimaryBorder: "#155acd",
                            colorError: "#b42318",
                        },
                        components: {
                            Input: { colorBorder: "#808896" },
                            Button: { defaultBorderColor: "#808896", colorTextDisabled: "#606979" },
                        },
                    }}
                >
                    {context}
                    {children}
                </ConfigProvider>
            </StyleProvider>
        </QueryClientProvider>
    )
}
