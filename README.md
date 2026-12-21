# 格数科技 Vite 项目模板

使用 Vite 8、React 19、React Router 8 和 TypeScript 7。生产构建目标为 Chrome 102 及以上版本。开发环境建议使用 Node.js 24 和 pnpm 12。

## 创建新项目

```bash
git clone https://github.com/1adybug/geshu-rsbuild-template my-new-project
cd my-new-project
git remote rename origin template
git remote set-url --push template no_push://template
pnpm install
pnpm dev
```

## 常用命令

| 命令                      | 用途                                                             |
| ------------------------- | ---------------------------------------------------------------- |
| `pnpm dev`                | 启动 Vite 开发服务并打开浏览器                                   |
| `pnpm typecheck`          | 生成兼容补丁和路由，运行 TypeScript 类型检查，无需先启动开发服务 |
| `pnpm lint`               | 使用 Oxlint 和 `@luzixu/oxlint` 检查代码，警告也会导致检查失败   |
| `pnpm format`             | 使用 Oxfmt 和 `@luzixu/oxfmt` 格式化文件                         |
| `pnpm exec oxfmt --check` | 仅检查格式                                                       |
| `pnpm test`               | 运行配置回归测试                                                 |
| `pnpm build`              | 生成生产文件到 `dist/`                                           |
| `pnpm preview`            | 在本地预览最近一次生产构建                                       |

Husky 在提交前运行 lint-staged。暂存的 JS 和 TS 文件依次执行 Oxlint 自动修复、Oxfmt 格式化和 Oxlint 严格复检。其他受支持的文件只执行格式化。

## 开发端口

开发服务读取进程环境变量 `PORT`，未设置时使用 `5173`。PowerShell 中可这样指定端口：

```powershell
$env:PORT = "5174"
pnpm dev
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
- `pnpm polyfills` 根据 `.browserslistrc` 和已安装的 `core-js` 自动生成 `generated/polyfills.ts`。开发、构建和类型检查前都会生成此文件。调整浏览器范围时同步更新 `vite.config.ts` 中的 `build.target`，将重新生成的文件一并提交。
