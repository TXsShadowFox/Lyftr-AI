import type { ReactNode } from "react";

// Render the small, common Markdown subset emitted by chat models. React
// escapes all text, including HTML supplied by a model or a user.
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*\n]+\*\*|`[^`\n]+`)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index} className="font-semibold text-ink">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return <code key={index} className="rounded bg-surface-strong px-1 py-0.5 font-mono text-[.9em] text-accent">{part.slice(1, -1)}</code>;
    }
    return part;
  });
}

export function MessageText({ content }: { content: string }) {
  return (
    <div className="whitespace-pre-wrap break-words text-[15px] leading-7 text-ink/90">
      {content.split(/(```[\s\S]*?```)/g).map((part, index) => {
        if (part.startsWith("```") && part.endsWith("```")) {
          const code = part.slice(3, -3).replace(/^\w+\n/, "").replace(/^\n/, "");
          return <pre key={index} className="my-3 overflow-x-auto rounded-xl border border-line bg-canvas p-4 text-xs leading-5"><code>{code}</code></pre>;
        }
        return <span key={index}>{inline(part)}</span>;
      })}
    </div>
  );
}
