<h1 align="center">
  <a href="https://proxira.oceandeep.top/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/oceanDeep512/proxira/main/docs/images/proxira-wordmark-dark.png">
      <img src="https://raw.githubusercontent.com/oceanDeep512/proxira/main/docs/images/proxira-wordmark.png" width="240" alt="Proxira">
    </picture>
  </a>
</h1>

<p align="center">
  本地 HTTP 调试代理，实时查看请求、响应和流式输出
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/proxira"><img alt="npm version" src="https://img.shields.io/npm/v/proxira"></a>
  <img alt="node" src="https://img.shields.io/badge/node-%3E%3D20-339933">
  <img alt="license" src="https://img.shields.io/badge/license-MIT-blue">
</p>

Proxira 是一个本地 HTTP 调试代理。它把请求转发到你的上游服务，在浏览器里实时展示请求、响应、耗时和错误，支持逐帧查看 SSE、模拟接口和重放请求。

[使用指南](https://proxira.oceandeep.top/guide/) · [更新日志](https://proxira.oceandeep.top/changelog/) · [反馈问题](https://github.com/oceanDeep512/proxira/issues)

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

## 其他安装方式

```bash
npx proxira@0.4.2    # 临时使用指定版本
npm install -g proxira
proxira              # 全局安装后启动
```

## 常用参数

| 参数 | 说明 | 默认值 |
| --- | --- | --- |
| `-p, --port <port>` | 服务端口 | `3000` |
| `-t, --target <url>` | 上游服务地址 | `http://localhost:8080` |
| `--host [address]` | 监听地址，**不带值即开放到局域网** | `127.0.0.1` |
| `-x, --prefix <path>` | 自定义代理前缀 | `/proxira` |
| `-nx, --no-prefix` | 关闭代理前缀（直转发） | — |
| `-s, --https` | 本地 HTTPS 调试（自签名证书） | — |
| `--token <token>` | 内部 API / SSE 访问令牌 | 关闭 |

更多示例见[完整使用指南](https://proxira.oceandeep.top/guide/)。Proxira 不接管系统代理，不支持 WebSocket 等 HTTP Upgrade 协议。

> 默认仅监听 `127.0.0.1`。面板可以查看原文和修改上游地址，请勿直接暴露到公网。历史文件和 JSON 导出可能包含令牌及 Cookie。

如果 Proxira 帮你定位了问题，欢迎[在 GitHub 上点个 Star](https://github.com/oceanDeep512/proxira)。

## License

MIT
