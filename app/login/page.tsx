import { type ComponentProps, type FC, useEffect, useState } from "react"

import { Button, Form, Input } from "antd"

import type { LoginParams } from "@/apis/login"

import logo from "@/assets/logo.svg?url"

import { useLogin } from "@/hooks/useLogin"
import { useSendCaptcha } from "@/hooks/useSendCaptcha"

const CodeInput: FC<ComponentProps<typeof Input>> = ({ children, ...props }) => (
    <div className="flex flex-wrap items-start gap-2">
        <Input className="min-h-12 min-w-0 flex-[2_1_7rem]" {...props} />
        {children}
    </div>
)

const Page: FC = () => {
    const [form] = Form.useForm<LoginParams>()
    const usernameOrPhone = Form.useWatch("usernameOrPhone", form)
    const [validateOnChange, setValidateOnChange] = useState(false)
    const [secondsLeft, setSecondsLeft] = useState(0)
    const { mutate: login, isPending: isLoginPending } = useLogin()

    const { mutate: sendCaptcha, isPending: isSendCaptchaPending } = useSendCaptcha({
        onSuccess() {
            setSecondsLeft(60)
            form.focusField("code")
        },
    })

    useEffect(() => {
        if (secondsLeft <= 0) return
        const timeout = setTimeout(() => setSecondsLeft(left => left - 1), 1000)
        return () => clearTimeout(timeout)
    }, [secondsLeft])

    const isRequesting = isLoginPending || isSendCaptchaPending

    // 保持输入框的 onChange 绑定稳定，首次提交失败后再逐项校验修改。
    const requiredRule = { required: true, whitespace: true, validateTrigger: validateOnChange ? "onChange" : [] }

    function handleFinish(values: LoginParams) {
        if (!isRequesting) login(values)
    }

    return (
        <main className="grid min-h-full grid-cols-1 sm:grid-cols-2">
            <title>登录</title>
            <div className="grid min-w-0 grid-rows-[1fr_auto_1fr] gap-y-6 px-4 py-6 sm:px-6 md:p-8">
                <div className="flex flex-wrap items-center gap-2 self-start">
                    <img className="h-10 w-10 flex-none" src={logo} alt="" />
                    <h1 className="text-2xl font-bold">格数科技</h1>
                </div>
                <Form<LoginParams>
                    name="login_form"
                    className="w-full min-w-0 max-w-xs justify-self-center"
                    form={form}
                    layout="vertical"
                    size="large"
                    method="post"
                    noValidate
                    initialValues={{ usernameOrPhone: "", code: "" }}
                    scrollToFirstError={{ block: "center", focus: true }}
                    onFinish={handleFinish}
                    onFinishFailed={() => setValidateOnChange(true)}
                >
                    <Form.Item<LoginParams> name="usernameOrPhone" label="用户名或手机号" rules={[{ ...requiredRule, message: "请输入用户名或手机号" }]}>
                        <Input
                            className="min-h-12"
                            name="usernameOrPhone"
                            autoComplete="username"
                            autoCapitalize="none"
                            autoCorrect="off"
                            spellCheck={false}
                            readOnly={isRequesting}
                            required
                        />
                    </Form.Item>
                    <Form.Item<LoginParams> name="code" label="验证码" rules={[{ ...requiredRule, message: "请输入验证码" }]}>
                        <CodeInput
                            name="code"
                            autoComplete="one-time-code"
                            autoCapitalize="none"
                            autoCorrect="off"
                            spellCheck={false}
                            readOnly={isLoginPending}
                            required
                        >
                            <Button
                                className="min-h-12 max-w-full flex-[1_0_7.5em] px-2 tabular-nums"
                                htmlType="button"
                                loading={isSendCaptchaPending}
                                disabled={isRequesting || secondsLeft > 0 || !usernameOrPhone?.trim()}
                                onClick={() => sendCaptcha(usernameOrPhone)}
                            >
                                {isSendCaptchaPending ? "发送中" : secondsLeft > 0 ? `${secondsLeft} 秒后重试` : "发送验证码"}
                            </Button>
                        </CodeInput>
                    </Form.Item>
                    <Button className="min-h-12" color="primary" variant="solid" block disabled={isRequesting} loading={isLoginPending} htmlType="submit">
                        登录
                    </Button>
                </Form>
            </div>
            <div className="hidden bg-[url('@/assets/login.webp')] bg-cover bg-bottom sm:block" />
        </main>
    )
}

export default Page
