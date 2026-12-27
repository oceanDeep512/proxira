import { Settings } from "lucide-react";
import wordmark from "../../../../web/public/proxira-wordmark.svg?no-inline";
import { useProxiraStore } from "../../store/proxira";
import { Pill } from "../ui/Pill";
import { IconButton } from "../ui/IconButton";
import { Tooltip } from "../ui/Tooltip";
import { cn } from "../../lib/cn";

const connectionMeta = {
  open: { label: "在线", tone: "success" as const },
  connecting: { label: "连接中", tone: "warning" as const },
  closed: { label: "离线", tone: "danger" as const },
};

export const TopBar = ({
  onOpenSettings,
  className,
}: {
  /** 打开设置面板。主题切换与重置已收入设置通用标签。 */
  onOpenSettings: () => void;
  className?: string;
}) => {
  const connectionState = useProxiraStore((state) => state.connectionState);
  const connectSse = useProxiraStore((state) => state.connectSse);

  const meta = connectionMeta[connectionState];

  return (
    <header
      className={cn(
        // 顶栏永远不参与伸缩：外层是纵向 flex 列，带 flex-1 会被垂直拉满。
        "px-panel flex min-w-0 shrink-0 grow-0 basis-auto items-center justify-between gap-1 hub:gap-3",
        "border-b border-line px-2 py-2.5 hub:px-4",
        "panel:w-full",
        className,
      )}
    >
      <h1 className="flex min-w-0 items-center gap-3">
        <img
          src={wordmark}
          alt="Proxira"
          width="240"
          height="64"
          className="h-7 w-auto min-w-0 select-none object-contain hub:h-8"
        />
        <span className="whitespace-nowrap border-l border-line-strong pl-3 text-[13px] font-medium text-fg-soft max-hub:sr-only">
          请求观测面板
        </span>
      </h1>

      <div className="flex shrink-0 items-center justify-end gap-1 hub:gap-2">
        <Tooltip label="觉得 Proxira 好用？欢迎在 GitHub 上点个 Star" side="bottom">
          <a
            href="https://github.com/oceanDeep512/proxira"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="在 GitHub 上给 Proxira 点 Star（新标签页打开）"
            className={cn(
              "inline-flex h-9 min-w-9 items-center justify-center gap-1.5 rounded-full",
              "border border-line bg-surface-2 text-[13px] font-medium text-fg-soft",
              "transition-colors hover:border-line-strong hover:text-fg",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
              "pointer-coarse:h-11 pointer-coarse:min-w-11 min-[380px]:px-3",
            )}
          >
            <svg className="size-4" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.42 7.42 0 0 1 2-.27c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"></path>
            </svg>
            <span className="max-[380px]:hidden">Star</span>
          </a>
        </Tooltip>

        {/* 状态本身就是重连入口：点一下重新建立 SSE，省掉一个专用按钮 */}
        <Pill
          tone={meta.tone}
          className="gap-1.5 py-1"
          onClick={connectSse}
          disabled={connectionState === "connecting"}
          title={
            connectionState === "connecting" ? "正在重连…" : "重新建立连接（点击手动重连）"
          }
          label="重新建立连接"
        >
          <span className="relative flex size-1.5">
            <span
              className={cn(
                "absolute inset-0 rounded-full bg-current",
                connectionState === "open" && "animate-ping opacity-70",
              )}
            />
            <span className="relative size-1.5 rounded-full bg-current" />
          </span>
          <span><span className="max-[380px]:hidden">服务</span>{meta.label}</span>
        </Pill>

        <Tooltip label="设置">
          <IconButton label="设置" onClick={onOpenSettings}>
            <Settings className="size-4" />
          </IconButton>
        </Tooltip>
      </div>
    </header>
  );
};
