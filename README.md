<h1 align="center">
  <a href="https://proxira.oceandeep.top/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/images/proxira-wordmark-dark.png">
      <img src="docs/images/proxira-wordmark.png" width="240" alt="Proxira">
    </picture>
  </a>
</h1>

<p align="center">
  本地 HTTP 调试代理，实时查看请求、响应和流式输出
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/proxira"><img alt="npm version" src="https://img.shields.io/npm/v/proxira"></a>
  <img alt="node" src="https://img.shields.io/badge/node-%3E%3D20-339933">
  <img alt="pnpm" src="https://img.shields.io/badge/pnpm-10-F69220">
  <img alt="license" src="https://img.shields.io/badge/license-MIT-blue">
</p>

<p align="center">
  <a href="https://proxira.oceandeep.top/">官网</a> ·
  <a href="https://proxira.oceandeep.top/guide/">使用指南</a> ·
  <a href="https://proxira.oceandeep.top/changelog/">更新日志</a> ·
  <a href="https://www.npmjs.com/package/proxira">npm</a> ·
  <a href="https://github.com/oceanDeep512/proxira/issues">问题反馈</a>
</p>

把前端、SDK 或脚本的请求发到 Proxira，就能在浏览器里检查请求头、正文、状态码和耗时。调试流式接口时，可以边接收边查看 SSE 事件。

![Proxira 请求列表和响应详情](apps/web/public/dashboard-overview.webp)

如果 Proxira 帮你定位了问题，欢迎[在 GitHub 上点个 Star](https://github.com/oceanDeep512/proxira)。

## 快速开始

假设你的接口是 `http://localhost:8080/api/users`。先启动自己的后端，再运行 Proxira。

```bash
npx proxira --target http://localhost:8080
```

打开 [请求观测面板](http://localhost:3000/_proxira/ui)，在另一个终端发一条请求。

```bash
curl "http://localhost:3000/proxira/api/users"
```

面板里会出现 `GET /api/users`。点开「响应 Body」查看返回内容，或在「请求 Headers」核对请求头。

| 接入位置 | 填写的地址 |
| --- | --- |
| Proxira 的转发地址 | `http://localhost:8080`，替换为你的上游服务 |
| 前端或 SDK 的 `baseURL` | `http://localhost:3000/proxira`，保留原来的接口路径 |

首次启动时，`--target` 设置默认上游。已有配置时会恢复上次选中的地址，可在面板的「转发地址」里切换或编辑。若端口有变化，以终端输出为准。

> [!IMPORTANT]
> 默认仅监听 `127.0.0.1`。面板可以查看请求原文、修改上游地址，请勿直接暴露到公网。历史文件和 JSON 导出可能包含令牌及 Cookie。

## 常用调试场景

| 想做什么 | 从哪里开始 |
| --- | --- |
| 定位失败或耗时长的请求 | [筛选请求、查看详情](https://proxira.oceandeep.top/guide/#面板导览) |
| 给多个环境复用鉴权头 | [请求头分组](https://proxira.oceandeep.top/guide/#请求头分组) |
| 后端未就绪，先调试前端 | [Mock 拦截](https://proxira.oceandeep.top/guide/#mock-拦截) |
| 验证超时、报错和断流处理 | [故障注入](https://proxira.oceandeep.top/guide/#故障注入) |
| 修改参数并比较两次响应 | [请求重放与差异对比](https://proxira.oceandeep.top/guide/#请求重放与差异对比) |

更多选项见 [CLI 参数](https://proxira.oceandeep.top/guide/#cli-参数)、[环境变量](https://proxira.oceandeep.top/guide/#环境变量) 和 [内部管理接口](https://proxira.oceandeep.top/guide/#内部管理接口)。

## 仓库结构

```text
proxira/
├─ apps/
│  ├─ getway/       # 代理服务、CLI、内部 API、SSE（npm 包主体）
│  ├─ dashboard/    # React 19 + Vite + Tailwind v4 管理面板
│  └─ web/          # 官网（Astro，独立依赖，已排除出 pnpm workspace）
├─ packages/
│  └─ core/         # 前后端共享 types
├─ scripts/         # 发版辅助（更新日志草稿 / 校验）
├─ package.json     # Monorepo 根脚本
└─ pnpm-workspace.yaml
```

```mermaid
flowchart LR
  Client[Client / SDK / Frontend] --> Proxy[Proxira Proxy Service]
  Proxy --> Upstream[Target Upstream API]
  Proxy --> Runtime[Runtime Store]
  Runtime --> SSE[SSE /_proxira/api/events]
  Runtime --> API[Internal API /_proxira/api/*]
  API --> Dashboard[Dashboard UI /_proxira/ui]
  SSE --> Dashboard
```

## 开发命令（Monorepo）

在仓库根目录运行以下命令，启动代理服务和面板开发服务器。

```bash
pnpm install
pnpm dev
```

| 命令 | 作用 |
| --- | --- |
| `pnpm dev` | 一键启动：后端 watch（:3000）+ 面板 dev server（:5173），并行运行 |
| `pnpm dev:server` / `pnpm dev:web` | 只起后端 / 只起面板 |
| `pnpm build` | 构建可发布产物（dashboard → 同步进 getway → tsc） |
| `pnpm start` | `build` + 启动后端（等价于跑发布包） |
| `pnpm serve` | 只启动后端（用已有 `dist`） |
| `pnpm test` | 后端 vitest 全量测试 |

> [!TIP]
> **dev 模式请用环境变量调参，CLI 参数无效**：`pnpm dev` 跑的是 `src/index.ts`，
> 而 `-p` / `-t` / `--host` 只在 `cli.ts` 里解析（它的工作就是转成环境变量再启动服务）。
>
> ```bash
> PORT=4000 VITE_PROXY_DEV_TARGET=http://127.0.0.1:4000 pnpm dev
> ```

> [!WARNING]
> 不要直接敲 `pnpm pack` / `pnpm publish` —— 它们是 **pnpm 内置命令**，作用于根目录自身
> （根包 `private: true`），不会带上 `run`。发布一律走 `pnpm run pack:app` / `pnpm run publish:npm`。

## 发布到 npm

```bash
pnpm test                  # 后端测试
pnpm run pack:app          # 本地验证产物：生成 proxira-<version>.tgz，可装到干净目录试跑
pnpm run publish:npm       # 发布（prepublishOnly 会自动构建）
```

> [!TIP]
> 发布走 `pnpm publish`（**不是** `npm publish`）：`@proxira/core` 用 `workspace:*` 协议，
> 只有 pnpm 会把它改写成真实版本号。

### 更新日志怎么同步到官网

**更新日志只有一份，就在官网**：`apps/web/src/data/changelog.ts`。仓库里不再维护
`CHANGELOG.md`，避免两处各写一遍、然后慢慢漂移。发版按下面五步走：

```bash
# 1) 升版本号（只改 package.json，不打 tag）
pnpm run bump:minor        # 或 bump:patch / bump:major

# 2) 从本次提交生成草稿条目，自动插到 changelog.ts 顶部
pnpm run changelog:draft

# 3) 手改文案：摘要一句话 + 各条改成用户能读懂的话，删掉 chore/docs 这类内部改动
#    （脚本会提示有几条不像用户可见的改动）

# 4) 校验 + 提交推送。官网接的是这个仓库，push 后会自动重建
pnpm run check:changelog
git add -A && git commit -m "chore: release proxira v0.5.0" && git push

# 5) 发布到 npm
pnpm run publish:npm
```

为什么要有 `check:changelog`：它挂在 `publish:npm` 前面，更新日志里没有当前版本的条目就**发不出去**。
否则「忘了写更新日志」这种失误只有用户翻官网时才会发现。

为什么草稿还要手改一遍：提交信息是写给开发者的（含 `refactor:` / `docs:` 这类内部改动），
更新日志是写给用户的。脚本保证**不漏**，文案由人保证**能读懂**。

## 能力边界

- **不支持 WebSocket 及其他 HTTP Upgrade 协议**：握手请求返回 `501`，不静默降级。调试 WebSocket 请直连上游。
- **不做系统代理接管**：只监听自己的端口，需要你手动把请求地址指过去。
- 支持将请求转发到 HTTPS 上游。`--https` 控制客户端到本地代理的连接，Proxira 不会拦截其他应用直连的 HTTPS 流量。
- 其余细节（正文截断阈值、流式捕获、超时语义等）见官网的
  [能力边界](https://proxira.oceandeep.top/guide/#能力边界)。

## License

MIT
