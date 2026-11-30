import { PanelLeftClose, PanelLeftOpen, Plus } from "lucide-react";

import type { HealthState } from "../hooks/useHealth";
import { shortSessionId } from "../lib/session";
import { StatusChip } from "./StatusChip";

interface TopBarProps {
  health: HealthState;
  sessionId: string;
  isSending: boolean;
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  onNewSession: () => void;
}

export function TopBar({
  health,
  sessionId,
  isSending,
  isSidebarOpen,
  onToggleSidebar,
  onNewSession,
}: TopBarProps) {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-line/60 bg-canvas/40 px-4 backdrop-blur lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-body transition hover:border-accent/40 hover:text-ink"
          aria-label={isSidebarOpen ? "Collapse sidebar" : "Open navigation"}
          title={isSidebarOpen ? "Hide sidebar" : "Show sidebar"}
          aria-controls="app-sidebar"
        >
          {isSidebarOpen ? (
            <PanelLeftClose size={15} strokeWidth={1.75} />
          ) : (
            <PanelLeftOpen size={15} strokeWidth={1.75} />
          )}
        </button>
        <div className="flex min-w-0 items-center gap-2 text-sm font-semibold tracking-tight">
          <span className="whitespace-nowrap text-ink">lyftr<span className="text-accent">:ai</span></span>
          <span className="hidden text-faint sm:inline">/</span>
          <span className="hidden truncate font-normal text-muted sm:inline">Chat</span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3 sm:gap-5">
        <StatusChip state={health} />
        <span className="hidden font-mono text-[10px] text-faint md:inline">
          Session {shortSessionId(sessionId)}
        </span>
        <button
          type="button"
          onClick={onNewSession}
          disabled={isSending}
          className="inline-flex h-9 items-center gap-2 rounded-full bg-ink px-3 text-xs font-semibold text-canvas transition hover:bg-[#efc9cc] disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Start a new session"
        >
          <Plus size={13} strokeWidth={2} />
          <span className="hidden sm:inline">New</span>
        </button>
      </div>
    </header>
  );
}
