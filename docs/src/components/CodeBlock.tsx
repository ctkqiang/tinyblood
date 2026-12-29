import { useMemo, useState } from "react";
import { Check, Copy, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { tokenClass, tokenizeBlood } from "@/lib/highlight";
import { cn } from "@/lib/utils";

interface CodeBlockProps {
  code: string;
  label?: string;
  language?: "blood" | "shell";
  copyText: string;
  copiedText: string;
  className?: string;
}

export function CodeBlock({
  code,
  label,
  language,
  copyText,
  copiedText,
  className,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const isBlood = language === "blood" || (label?.endsWith(".blood") ?? false);
  const tokens = useMemo(() => (isBlood ? tokenizeBlood(code) : null), [code, isBlood]);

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
        "overflow-hidden rounded-xl border border-border bg-zinc-50 text-zinc-900 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100",
        className
      )}
    >
      <div className="flex items-center justify-between border-b border-border/80 bg-zinc-100/90 px-3.5 py-2 dark:border-zinc-800/90 dark:bg-zinc-900/80">
        <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
          <Terminal className="size-3.5 text-primary" />
          <span className="font-mono">{label ?? "shell"}</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleCopy}
          className="h-7 px-2.5 text-xs text-zinc-700 hover:bg-zinc-200/80 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
        >
          {copied ? (
            <>
              <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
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
      <pre className="overflow-x-auto p-4 text-xs leading-6 text-zinc-900 dark:text-zinc-100 sm:text-[13px]">
        <code>
          {tokens
            ? tokens.map((tok, idx) => (
                <span key={idx} className={tokenClass(tok.kind)}>
                  {tok.value}
                </span>
              ))
            : code}
        </code>
      </pre>
    </div>
  );
}
