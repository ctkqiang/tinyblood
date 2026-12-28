import { useState } from "react";
import { Check, Copy, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CodeBlockProps {
  code: string;
  label?: string;
  copyText: string;
  copiedText: string;
  className?: string;
}

export function CodeBlock({
  code,
  label,
  copyText,
  copiedText,
  className,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-border bg-zinc-950 text-zinc-100 shadow-sm",
        className
      )}
    >
      <div className="flex items-center justify-between border-b border-zinc-800/90 bg-zinc-900/80 px-3.5 py-2">
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <Terminal className="size-3.5 text-primary" />
          <span className="font-mono">{label ?? "shell"}</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleCopy}
          className="h-7 px-2.5 text-xs text-zinc-300 hover:bg-zinc-800 hover:text-white"
        >
          {copied ? (
            <>
              <Check className="size-3.5 text-emerald-400" />
              <span>{copiedText}</span>
            </>
          ) : (
            <>
              <Copy className="size-3.5" />
              <span>{copyText}</span>
            </>
          )}
        </Button>
      </div>
      <pre className="overflow-x-auto p-4 text-xs leading-6 text-zinc-100 sm:text-[13px]">
        <code>{code}</code>
      </pre>
    </div>
  );
}
