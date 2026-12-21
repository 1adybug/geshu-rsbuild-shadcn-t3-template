import { type FC, type SubmitEvent, useEffect, useRef, useState } from "react"

import type { LoginParams } from "@/apis/login"

import loginBackground from "@/assets/login.webp"
import logo from "@/assets/logo.svg?url"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

import { useLogin } from "@/hooks/useLogin"
import { useSendCaptcha } from "@/hooks/useSendCaptcha"

const Page: FC = () => {
    const [values, setValues] = useState<LoginParams>({
        usernameOrPhone: "",
        code: "",
    })

    const usernameRef = useRef<HTMLInputElement>(null)
    const codeRef = useRef<HTMLInputElement>(null)
    const [validateOnChange, setValidateOnChange] = useState(false)
    const [secondsLeft, setSecondsLeft] = useState(0)

    const { mutate: login, isPending: isLoginPending } = useLogin()

    const { mutate: sendCaptcha, isPending: isSendCaptchaPending } = useSendCaptcha({
        onSuccess() {
            setSecondsLeft(60)
            codeRef.current?.focus()
        },
    })

    useEffect(() => {
        if (secondsLeft <= 0) return
        const timeout = setTimeout(() => setSecondsLeft(current => current - 1), 1000)
        return () => clearTimeout(timeout)
    }, [secondsLeft])

    const isRequesting = isLoginPending || isSendCaptchaPending
    const usernameOrPhone = values.usernameOrPhone.trim()
    const code = values.code.trim()

    const missingUsername = validateOnChange && !usernameOrPhone
    const missingCode = validateOnChange && !code

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        if (isRequesting) return

        if (!usernameOrPhone || !code) {
            setValidateOnChange(true)
            const input = !usernameOrPhone ? usernameRef.current : codeRef.current
            input?.focus()
            return
        }

        login(values)
    }

    return (
        <main className="grid min-h-full grid-cols-1 sm:grid-cols-2">
            <title>登录</title>
            <div className="grid min-w-0 grid-rows-[1fr_auto_1fr] gap-y-6 px-4 py-6 sm:px-6 md:p-8">
                <div className="flex flex-wrap items-center gap-2 self-start">
                    <img className="h-10 w-10 flex-none" src={logo} alt="" />
                    <h1 className="text-2xl font-bold">格数科技</h1>
                </div>
                <form className="grid w-full max-w-xs min-w-0 gap-5 justify-self-center" method="post" noValidate onSubmit={handleSubmit}>
                    <div className="grid min-w-0 gap-2">
                        <label className="text-sm font-medium" htmlFor="usernameOrPhone">
                            用户名或手机号
                        </label>
                        <Input
                            ref={usernameRef}
                            id="usernameOrPhone"
                            className="min-h-12 border-muted-foreground"
                            name="usernameOrPhone"
                            value={values.usernameOrPhone}
                            autoComplete="username"
                            autoCapitalize="none"
                            autoCorrect="off"
                            spellCheck={false}
                            readOnly={isRequesting}
                            required
                            aria-invalid={missingUsername}
                            aria-describedby={missingUsername ? "username-error" : undefined}
                            onChange={event => setValues({ ...values, usernameOrPhone: event.target.value })}
                        />
                        {missingUsername && (
                            <p id="username-error" className="text-sm text-destructive" role="alert">
                                请输入用户名或手机号
                            </p>
                        )}
                    </div>
                    <div className="grid min-w-0 gap-2">
                        <label className="text-sm font-medium" htmlFor="code">
                            验证码
                        </label>
                        <div className="flex flex-wrap items-start gap-2">
                            <Input
                                ref={codeRef}
                                id="code"
                                className="min-h-12 min-w-0 flex-[2_1_7rem] border-muted-foreground"
                                name="code"
                                value={values.code}
                                autoComplete="one-time-code"
                                autoCapitalize="none"
                                autoCorrect="off"
                                spellCheck={false}
                                readOnly={isLoginPending}
                                required
                                aria-invalid={missingCode}
                                aria-describedby={missingCode ? "code-error" : undefined}
                                onChange={event => setValues({ ...values, code: event.target.value })}
                            />
                            <Button
                                className="min-h-12 max-w-full flex-[1_0_7.5em] border-muted-foreground px-2 tabular-nums"
                                type="button"
                                variant="outline"
                                disabled={isRequesting || secondsLeft > 0 || !usernameOrPhone}
                                aria-busy={isSendCaptchaPending}
                                onClick={() => sendCaptcha(usernameOrPhone)}
                            >
                                {isSendCaptchaPending ? "发送中" : secondsLeft > 0 ? `${secondsLeft} 秒后重试` : "发送验证码"}
                            </Button>
                        </div>
                        {missingCode && (
                            <p id="code-error" className="text-sm text-destructive" role="alert">
                                请输入验证码
                            </p>
                        )}
                    </div>
                    <Button className="min-h-12 w-full" type="submit" disabled={isRequesting} aria-busy={isLoginPending}>
                        {isLoginPending ? "登录中…" : "登录"}
                    </Button>
                </form>
            </div>
            <div className="hidden bg-cover bg-bottom sm:block" style={{ backgroundImage: `url(${loginBackground})` }} />
        </main>
    )
}

export default Page
