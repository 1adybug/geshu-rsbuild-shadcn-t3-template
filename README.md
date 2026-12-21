# geshu-rsbuild-shadcn-t3-template

使用 Vite+ 1.11.1、Vite 8、React 19、React Router 8 和 TypeScript 7。项目使用 Tailwind CSS 3 和 shadcn/ui new-york / Radix，浏览器目标为 Chrome 102 及以上版本。项目通过 `package.json` 的 `engines.node` 指定 Node.js `26.x`，不固定次版本和补丁版本。`devEngines.packageManager` 要求 pnpm `^12.30.1`。

## 创建新项目

先按 [Vite+ 安装指南](https://viteplus.dev/guide/)安装全局 `vp`，在新终端中运行以下命令。

```bash
git clone https://github.com/1adybug/geshu-rsbuild-shadcn-t3-template my-new-project
cd my-new-project
git remote rename origin template
git remote set-url --push template no_push://template
vp install
vp run verify
vp test
vp dev
```

本模板的直接上游为 [geshu-rsbuild-shadcn-template](https://github.com/1adybug/geshu-rsbuild-shadcn-template)。同步时保留 Tailwind CSS 3 的 PostCSS 配置和 Chrome 102 的 `:has()` 兼容处理。

## 常用命令

| 命令             | 用途                                                             |
| ---------------- | ---------------------------------------------------------------- |
| `vp dev`         | 启动开发服务并打开浏览器                                         |
| `vp check`       | 日常检查格式、代码规则和类型，使用已有的生成文件                 |
| `vp run verify`  | 每次先生成兼容补丁和路由，再做全量检查，包括生成路由的类型       |
| `vp lint`        | 使用 Oxlint 和 `@luzixu/oxlint` 检查代码，警告也会导致检查失败   |
| `vp fmt`         | 使用 Oxfmt 和 `@luzixu/oxfmt` 格式化文件，支持 Tailwind 类名排序 |
| `vp fmt --check` | 仅检查格式                                                       |
| `vp test`        | 使用 Vitest 运行配置、权限和登录回归测试                         |
| `vp build`       | 生成生产文件到 `dist/`                                           |
| `vp preview`     | 在本地预览最近一次生产构建                                       |

首次安装、切换分支或增删页面后，运行 `vp run verify`，无需提前启动开发服务。生成失败时任务立即停止。Vite+ 通过共享预设启用 `typeAware` 和 `typeCheck`。由于 Git 忽略路由表，任务会在全项目扫描后显式检查 `components/Router.tsx` 的类型。测试单独运行。

### 从旧版模板切换

把 CI、本地脚本和编辑器任务中的 `pnpm typecheck` 换成 `vp run verify`，其余入口按上表调整。旧的 `pnpm fg` 对应 `vp run fg`，会格式化、暂存并提交全部改动。

安装时 `vp config --no-agent` 配置 Git 钩子。已有克隆请用 `vp hooks status` 确认状态。如果仍指向 `.husky/_`，确认原有自定义检查已迁移后，在该克隆执行一次 `vp hooks enable --replace-husky`。

每次提交前，`.vite-hooks/pre-commit` 运行 `vp run verify` 对工作区做全量检查。检查失败会阻止提交。

## 开发端口

开发服务读取进程环境变量 `PORT`，未设置时使用 `5173`。以下示例在 PowerShell 中指定端口。

```powershell
$env:PORT = "5174"
vp dev
```

## 客户端环境变量

从 Rsbuild 迁移时，将本地 `.env` 文件和构建环境中的变量按下表改名。修改后重启开发服务，生产环境需重新构建。旧键名不再读取。`VITE_` 变量会打包到客户端，请勿存放密钥。

| 旧变量                 | 新变量               | 未设置时的行为                   |
| ---------------------- | -------------------- | -------------------------------- |
| `PUBLIC_API_ORIGIN`    | `VITE_API_ORIGIN`    | 使用当前站点的 `location.origin` |
| `PUBLIC_API_PREFIX`    | `VITE_API_PREFIX`    | 请求路径不加前缀                 |
| `PUBLIC_COOKIE_PREFIX` | `VITE_COOKIE_PREFIX` | 登录凭据使用 `token`             |

例如，`VITE_API_PREFIX=api` 会将账户请求路径改为 `/api/auth/account`，`VITE_COOKIE_PREFIX=demo_` 会将登录凭据的 Cookie 名改为 `demo_token`。保留原变量值可继续读取原有 Cookie。

## 路由与构建

- 在 `app/` 下使用 `page.tsx`、`layout.tsx` 等文件定义路由。`@luzixu/react-router-cli` 生成 `components/Router.tsx`，开发时自动监听变更。该文件无需手动修改或提交。
- `@` 指向项目根目录。使用 `.svg?url` 获取资源地址，使用 `.svg?react` 导入 React 组件。
- `@vitejs/plugin-react` 启用了 Rust React Compiler。升级插件时请一并核对 `oxc-transform-react` 的版本约束。
- `vp run polyfills` 根据 `.browserslistrc` 和已安装的 `core-js` 生成 `generated/polyfills.ts`。`vp dev`、`vp build` 和 `vp run verify` 都会自动刷新此文件。调整浏览器范围时同步更新 `vite.config.ts` 中的 `build.target`，将重新生成的文件一并提交。
