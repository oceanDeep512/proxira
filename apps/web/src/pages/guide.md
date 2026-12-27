---
layout: ../layouts/Docs.astro
title: 用法
description: 从第一条请求开始，学习如何查看响应、改写请求头、模拟接口和重放请求。
eyebrow: 文档
---

## 安装与启动

假设你的后端运行在 `http://localhost:8080`。首次使用时，用 `--target` 指定上游服务。

```bash
npx proxira --target http://localhost:8080
```

直接运行 `npx proxira` 也会使用这个默认上游。如果有已保存的配置，启动时会恢复上次选中的转发地址，可在面板中切换或编辑。

需要固定版本时可运行 `npx proxira@0.4.1`。也可以用 `npm install -g proxira` 全局安装，之后执行 `proxira`。

> **版本提示**　npm 版 0.4.1 尚未包含下文标为「开发版」的功能。要体验这些功能，可按 [仓库开发说明](https://github.com/oceanDeep512/proxira#开发命令monorepo) 从源码启动。

默认端口为 `3000`，实际地址以终端输出为准。

| 地址 | 用途 |
| --- | --- |
| `http://localhost:3000/proxira` | 代理入口，把请求指到这里 |
| `http://localhost:3000/_proxira/ui` | 管理面板 |
| `http://localhost:3000/_proxira/api/health` | 健康检查 |

## 把请求接进来

打开[本地面板](http://localhost:3000/_proxira/ui)，另开终端，向代理发一条请求。把 `/api/users` 换成你的实际接口路径。

```bash
curl "http://localhost:3000/proxira/api/users"
```

面板里应出现 `GET /api/users`。Proxira 会移除 `/proxira` 前缀，向 `http://localhost:8080/api/users` 转发请求。

接入前端或 SDK 时，将 `baseURL` 改为 `http://localhost:3000/proxira`。如果原地址带有 `/v1` 等路径，保留在客户端或上游地址中的一处即可，避免重复拼接。

以下是几种独立的启动方式。

```bash
# 指定端口和上游
npx proxira --port 3010 --target http://localhost:8080

# 换一个前缀
npx proxira --prefix /debug-proxy --target http://localhost:8080

# 关掉前缀，所有路径都转发（/_proxira/* 仍留给面板）
npx proxira --no-prefix --target http://localhost:8080
```

> 关闭前缀后，`/_proxira/*` 依然保留给管理面板与内部 API，其余路径才转发到上游。

## 面板导览

- **找请求**　按路径搜索，按方法和状态筛选，或按时间和耗时排序。窄屏下点击「历史请求」打开列表。
- **看详情**　「概览」显示请求地址、状态码、耗时和来源。切换请求时，面板会保留当前标签页。
- **读正文**　在「请求 Body」或「响应 Body」中展开 JSON 树、切换原始文本或查看 SSE 事件。用 `⌘F` 或 `Ctrl+F` 查找已显示的内容。
- **跟进新请求**　查看旧记录时，新请求不会改变当前选中项。点击底部提示即可跳到最新记录。

## 请求头分组

请求头配置是**全局分组**模型：在设置面板的「请求头」里定义分组，转发地址里勾选生效，同一套鉴权头可以给多个地址共用。

- **固定请求头**：每个出站请求都带上，同名时覆盖客户端原值。
- **匹配规则**：按请求头**名称前缀**匹配（大小写不敏感），命中后 `set` 改写、`ignore` 直接不转发。

勾选多个分组时按**分组列表顺序**依次叠加，**后面的覆盖前面的**（列表里的上移/下移就是调整这个顺序）。

**开发版**　在详情的「请求 Headers」里切换「客户端请求头」和「转发请求头」，可以核对分组是否生效。转发请求头记录的是 Proxira 交给 `fetch` 的值，不含运行时自动补充的字段。旧记录和本地直接返回的 Mock 只有客户端请求头。

被代理接管的头不可配置：`host`、`content-length`、`transfer-encoding`、`connection`、`accept-encoding` 等既不能设为固定头，也不会被规则复活——配置里写了会在保存时返回 `400`。

## Mock 拦截

Mock 同样是**全局分组**模型：一个分组装多条接口规则，转发地址在编辑时勾选要让哪些分组生效。

一条规则 = 匹配（路径片段 + 可选 Method）+ 响应（状态码 / Headers / 正文，可勾选以 SSE 分片下发）。
**命中的请求直接返回，不会打到上游**。

匹配顺序：按分组列表顺序逐个分组问，组内第一条命中的规则胜出。分组可以整组停用，也可以单独停用某条规则。

## 故障注入

用故障注入验证客户端如何处理失败、慢请求和不完整的响应。`error` 会在本地返回错误，其余三种动作会访问上游。

| 动作 | 作用 | 典型场景 |
| --- | --- | --- |
| `error` | 直接以指定状态码失败，不请求上游 | 复现 5xx / 网关错误 |
| `delay` | 先等待 N 毫秒，再正常转发 | 复现慢请求、验证前端 loading |
| `break_stream` | 流式响应在第 N 个分片后断开 | 复现 SSE / LLM 流式中断 |
| `truncate` | 只保留响应前 N 字节后断开 | 复现响应被截断、JSON 解析失败 |

故障注入规则挂在**转发地址**上（每个地址一套），入口在设置面板的「Mock 拦截」标签底部。

## 请求重放与差异对比

**开发版**　请求正文在采集或落盘时被截断后，面板会禁用重放和复制 cURL，按 `recordId` 重放也会返回 `400`。仅响应正文被截断时仍可重放。

选中请求正文完整的记录后点「重放」。

1. 表单已按原请求预填 METHOD / URL / HEADERS / BODY，可以直接改（比如换个 model、改个 temperature）。
2. 发送后展示新响应的状态码、耗时，以及与**原响应**的逐行差异。
3. 重放**不经过拦截规则与 Mock 分组**，看到的永远是上游真实行为。
4. 重放结果会写入历史并标记「重放」，方便和原始请求对照。

## 敏感信息脱敏

默认对展示层做打码，不改落盘数据：`authorization`、`cookie`、`set-cookie`、`x-api-key`、`token`、`secret`、`password` 等键的值，JSON 正文会递归匹配。

点工具栏的眼睛图标可在「脱敏 / 原文」之间切换。

**开发版**　概览中的 URL、Query、复制 URL 和复制 cURL 都会按当前设置处理敏感查询参数。使用 0.4.1 时，分享 URL 或 cURL 前请手动检查并移除敏感参数。

重放编辑框、历史文件和 JSON 导出保留原文，可能包含鉴权信息。分享前请检查内容。

## HTTPS 调试

```bash
npx proxira gen-cert   # 生成本地证书（带环境检测）
npx proxira --https    # 启动 HTTPS
```

证书默认位于 `<数据目录>/certs/`，也可以手动指定：

```bash
npx proxira --https --https-key ./my-certs/key.pem --https-cert ./my-certs/cert.pem
```

> 这里加密的是**客户端到代理**这一段，代理转发给上游的请求仍是你原来的请求。

## 局域网共享

默认只监听 `127.0.0.1`，其他电脑连不上。要让局域网内的设备也用这台机器上的代理：

```bash
npx proxira --host
```

启动横幅会直接给出这台机器对外的地址，别的电脑填它就行。也可以只监听某一张网卡：`--host 192.168.1.4`。

> 开放后，同一网络里的任何人都能看到你的请求历史与响应正文（含 token / cookie），也能通过面板改上游地址。请只在可信网络里开，必要时配合 `--token`。

## 访问令牌

```bash
npx proxira --token my-secret
```

启用后 `/_proxira/api/*`（含 SSE）必须携带令牌，否则返回 401。传参方式二选一：`Authorization: Bearer my-secret`，或 URL 查询参数 `?token=my-secret`。

## 数据目录

数据与启动端口、启动方式、工作目录**无关**，按以下优先级解析：

1. `--data-dir <path>`
2. `PROXY_DATA_DIR` 环境变量
3. 用户级默认目录（macOS `~/Library/Application Support/Proxira`，Linux `~/.local/share/Proxira`，Windows `%APPDATA%\Proxira`）

```bash
proxira data-dir                       # 查看当前数据目录及来源
proxira migrate-data                   # 把旧版 ./.proxira 迁到统一目录
```

目录内存放 `config.json`（转发地址、请求头分组、Mock 分组）、`history.json`（请求历史）、`rules.json`（故障注入规则）与 `certs/`（证书）。

## CLI 参数

| 参数 | 说明 | 默认值 |
| --- | --- | --- |
| `-p, --port <port>` | 服务端口 | `3000` |
| `-t, --target <url>` | 上游服务地址 | `http://localhost:8080` |
| `-d, --data-dir <path>` | 数据目录 | [用户级目录](#数据目录) |
| `--host [address]` | 监听地址，不带值即局域网 | `127.0.0.1` |
| `-x, --prefix <path>` | 自定义代理前缀 | `/proxira` |
| `-nx, --no-prefix` | 关闭代理前缀 | — |
| `-s, --https` | 启用 HTTPS | — |
| `-b, --no-banner` | 关闭启动横幅 | — |
| `--token <token>` | 内部 API / SSE 访问令牌 | 关闭 |
| `-v, --version` | 版本信息 | — |

## 环境变量

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `PORT` | 服务端口 | `3000` |
| `PROXY_TARGET_URL` | 默认上游地址 | `http://localhost:8080` |
| `PROXY_DATA_DIR` | 数据目录 | [用户级目录](#数据目录) |
| `PROXY_PREFIX` | 代理前缀 | `/proxira` |
| `PROXY_HOST` | 监听地址 | `127.0.0.1` |
| `PROXY_UPSTREAM_TIMEOUT_MS` | 上游超时（毫秒），普通响应包含正文读取，流式响应收到响应头后解除超时 | `30000` |
| `PROXY_MAX_BODY_CAPTURE_BYTES` | 单条非流式正文的**采集**上限，`0` = 不限制 | `2097152` |
| `PROXY_HISTORY_PERSIST_BODY_LIMIT` | 单条正文写入 `history.json` 时的**落盘**上限，`0` = 不裁剪 | `65536` |
| `PROXY_REQUEST_CONTENT_LENGTH_LIMIT` | 单个请求体硬上限，超出直接返回 `413`（不转发） | `10485760` |
| `PROXY_STREAM_MAX_CAPTURE_BYTES` | 流式响应采集字节上限，`0` = 不限制 | `0` |
| `PROXY_STREAM_MAX_CAPTURE_MS` | 流式响应采集时长上限（毫秒），`0` = 不限制 | `0` |
| `PROXY_HISTORY_LIMIT` | 内存历史上限 | `1000` |
| `PROXY_ACCESS_TOKEN` | 访问令牌 | — |

## 内部管理接口

面板本身就是这些接口的消费者，所以它们对外也是稳定可用的 —— 你可以用脚本改转发地址、灌 Mock 规则、
拉历史记录，把 Proxira 塞进自己的联调流水线。接口都在 `/_proxira/api/` 下，返回 JSON；
配了 `--token` 时记得带访问令牌。

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `GET` | `/_proxira/api/health` | 健康检查 |
| `GET` | `/_proxira/api/status` | 服务状态（含 `dataDir` 数据目录） |
| `GET` | `/_proxira/api/config` | 读取当前配置 |
| `PUT` | `/_proxira/api/config` | 切换激活转发地址 |
| `POST` | `/_proxira/api/groups` | 创建转发地址（可带 `headerPresetIds` / `mockGroupIds`） |
| `PUT` | `/_proxira/api/groups/:id` | 更新转发地址（含生效的请求头分组 / Mock 分组） |
| `DELETE` | `/_proxira/api/groups/:id` | 删除转发地址 |
| `GET` | `/_proxira/api/header-presets` | 查询全部请求头分组 |
| `POST` | `/_proxira/api/header-presets` | 创建请求头分组 |
| `PUT` | `/_proxira/api/header-presets/:id` | 更新请求头分组（固定头 / 匹配规则 / 名称） |
| `DELETE` | `/_proxira/api/header-presets/:id` | 删除请求头分组（同时解除各转发地址的引用） |
| `POST` | `/_proxira/api/header-presets/:id/move` | 调整分组顺序（`direction: up｜down`） |
| `GET` | `/_proxira/api/mock-groups` | 查询全部 Mock 分组 |
| `POST` | `/_proxira/api/mock-groups` | 创建 Mock 分组 |
| `PUT` | `/_proxira/api/mock-groups/:id` | 更新 Mock 分组（名称 / 整组开关 / 规则整表替换） |
| `DELETE` | `/_proxira/api/mock-groups/:id` | 删除 Mock 分组（同时解除各转发地址的引用） |
| `POST` | `/_proxira/api/mock-groups/:id/move` | 调整分组顺序（`direction: up｜down`） |
| `GET` | `/_proxira/api/records` | 查询历史 |
| `GET` | `/_proxira/api/records/export` | 导出记录 |
| `DELETE` | `/_proxira/api/records/:id` | 删除单条 |
| `DELETE` | `/_proxira/api/records` | 清空转发地址历史 |
| `GET` | `/_proxira/api/rules` | 查询当前转发地址的拦截规则 |
| `POST` | `/_proxira/api/rules` | 创建拦截规则 |
| `PUT` | `/_proxira/api/rules/:id` | 更新拦截规则（含启用/停用） |
| `DELETE` | `/_proxira/api/rules/:id` | 删除拦截规则 |
| `POST` | `/_proxira/api/replay` | 重放一次请求（不经过规则引擎；`useCustomHeaders: true` 才套用请求头分组） |
| `GET` | `/_proxira/api/events` | SSE 事件流（面板实时更新靠它） |
| `POST` | `/_proxira/api/reset` | 重置数据 |
| `POST` | `/_proxira/api/open-folder` | 在系统文件管理器中打开数据目录 |

## 能力边界

- **不支持 WebSocket 及其他 HTTP Upgrade 协议**：握手请求返回 `501`，不静默降级。调试 WebSocket 请直连上游。
- **不做系统代理接管**：只监听自己的端口，需要你手动把请求地址指过去。
- **正文太大只会影响「记录」，不影响转发**：超过 `PROXY_MAX_BODY_CAPTURE_BYTES`（默认 2MB）时记录会被截断并标记 `truncated`，但转发给客户端的响应始终完整；落盘时还会按 `PROXY_HISTORY_PERSIST_BODY_LIMIT`（默认 64KB）再裁一次，所以重启后看到的往往比面板里短。这两个值都支持 `0` = 不限制 —— 需要复盘大报文时设成 `0` 即可，代价是 `history.json` 会跟着变大。
  - 注意区分：单个**请求体**超过 `PROXY_REQUEST_CONTENT_LENGTH_LIMIT`（默认 10MB）是**硬拒绝**（`413`，请求不会发给上游），不是截断。
- **流式响应默认全量捕获**：不按长度截断，也不会跑过超时被掐断。

## 常见问题

**为什么其他应用的请求没有出现在面板里？**

Proxira 只处理发到本地入口的请求。请修改调用方的请求地址或 `baseURL`，例如 `curl http://localhost:3000/proxira/api/users`。不要把这个入口设为系统的 `HTTP_PROXY` 或 `HTTPS_PROXY`。

**面板能打开，但请求返回 502，怎么排查？**

先在面板确认当前转发地址，再直接请求上游的同一路径。如果直连正常，检查「概览」中的完整 URL 和错误信息，确认端口、路径前缀和协议是否正确。

**上游使用 HTTPS 时能查看响应吗？**

可以。把转发地址设为 `https://` 开头的上游，客户端仍然访问 Proxira。`--https` 控制客户端到 Proxira 这一段的协议。应用直接访问第三方网站的流量不会经过 Proxira。

**如何让同事访问面板？**

仅在可信网络中使用[局域网共享](#局域网共享)，并配置[访问令牌](#访问令牌)。面板可以查看请求原文、修改转发地址，请勿直接暴露到公网。

---

如果 Proxira 帮你定位了问题，欢迎[在 GitHub 上点个 Star](https://github.com/oceanDeep512/proxira)。遇到问题可以[提交 Issue](https://github.com/oceanDeep512/proxira/issues)，请先移除令牌、Cookie 和其他敏感数据。
