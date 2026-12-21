import { type Path, createPath, matchPath } from "react-router"

export interface GetAuthRedirectParams {
    location: Path
    signedIn: boolean
    origin: string
}

export function getAuthRedirect({ location, signedIn, origin }: GetAuthRedirectParams) {
    const onLoginPage = matchPath("/login", location.pathname)

    if (!signedIn) {
        if (onLoginPage) return null
        const search = new URLSearchParams({ from: createPath(location) })
        return `/login?${search}`
    }

    if (!onLoginPage) return null

    const from = new URLSearchParams(location.search).get("from")
    if (!from?.startsWith("/") || from.startsWith("//") || from.includes("\\")) return "/"

    const target = new URL(from, origin)
    if (target.origin !== origin || target.pathname.startsWith("//") || matchPath("/login", target.pathname)) return "/"
    return createPath(target)
}
