import type { ReactNode } from "react";

import type { ChatMetadata } from "../types";

function MetaItem({
  label,
  children,
  className = "",
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className="flex min-w-0 items-baseline gap-2 rounded-full border border-line bg-surface/60 px-2.5 py-1.5">
      <dt className="shrink-0 text-[10px] text-faint">
        {label}
      </dt>
      <dd className={`min-w-0 truncate font-mono text-[10px] ${className}`}>
        {children}
      </dd>
    </div>
  );
}

export function AssistantMeta({ metadata }: { metadata: ChatMetadata }) {
  const isCache = metadata.resolution_source === "LLM_CACHE";

  return (
    <dl className="mt-5 flex flex-wrap gap-1.5">
      <MetaItem
        label="Source"
        className={isCache ? "text-success" : "text-accent"}
      >
        <span data-testid="meta-source">{metadata.resolution_source}</span>
      </MetaItem>
      <MetaItem label="Model" className="max-w-[220px] text-body">
        <span data-testid="meta-model">{metadata.model}</span>
      </MetaItem>
      <MetaItem label="Latency" className="text-body">
        <span data-testid="meta-latency">{metadata.latency_ms} ms</span>
      </MetaItem>
      <MetaItem label="In" className="text-body">
        <span data-testid="meta-input-tokens">{metadata.input_tokens}</span>
      </MetaItem>
      <MetaItem label="Out" className="text-body">
        <span data-testid="meta-output-tokens">{metadata.output_tokens}</span>
      </MetaItem>
      <MetaItem label="Key" className="text-body">
        {metadata.key_id ?? <span className="text-faint">CACHE</span>}
      </MetaItem>
      <MetaItem label="Fallbacks" className="text-body">
        {metadata.fallback_attempts}
      </MetaItem>
    </dl>
  );
}
