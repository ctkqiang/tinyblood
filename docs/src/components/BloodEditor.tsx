import { useMemo, useRef, type KeyboardEvent, type UIEvent } from "react";
import type { Locale } from "@/data/content";
import { tokenClass, tokenizeBlood } from "@/lib/highlight";

interface BloodEditorProps {
  value: string;
  onChange: (next: string) => void;
  faultLines?: number[];
  locale?: Locale;
  className?: string;
}

export function BloodEditor({
  value,
  onChange,
  faultLines = [],
  locale = "zh",
  className = "relative h-[320px]",
}: BloodEditorProps) {
  const preRef = useRef<HTMLPreElement | null>(null);
  const gutterRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const lines = useMemo(() => value.split("\n"), [value]);
  const faultSet = useMemo(() => new Set(faultLines), [faultLines]);
  const tokens = useMemo(() => tokenizeBlood(value), [value]);

  const handleScroll = (event: UIEvent<HTMLTextAreaElement>) => {
    const target = event.currentTarget;
    if (preRef.current) {
      preRef.current.scrollTop = target.scrollTop;
      preRef.current.scrollLeft = target.scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = target.scrollTop;
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Tab") return;
    event.preventDefault();
    const target = event.currentTarget;
    const start = target.selectionStart;
    const end = target.selectionEnd;
    const next = `${value.slice(0, start)}    ${value.slice(end)}`;
    onChange(next);
    window.requestAnimationFrame(() => {
      if (textareaRef.current) {
        textareaRef.current.selectionStart = start + 4;
        textareaRef.current.selectionEnd = start + 4;
      }
    });
  };

  return (
    <div className={`flex w-full min-w-0 max-w-full overflow-hidden bg-zinc-50 font-mono text-[12px] leading-6 dark:bg-[#0c0e14] sm:text-[12.5px] ${className}`}>
      <div
        ref={gutterRef}
        aria-hidden="true"
        className="w-9 shrink-0 select-none overflow-hidden border-r border-border bg-zinc-100/80 px-2 py-3.5 text-right text-zinc-500 dark:border-zinc-800/90 dark:bg-[#090b10] dark:text-zinc-600 sm:w-12 sm:px-3"
      >
        {lines.map((_, idx) => {
          const lineNo = idx + 1;
          const isFault = faultSet.has(lineNo);
          return (
            <div
              key={lineNo}
              className={isFault ? "text-red-600 dark:text-red-400 font-bold" : undefined}
            >
              {lineNo}
            </div>
          );
        })}
      </div>

      <div className="relative min-w-0 flex-1 overflow-hidden">
        <pre
          ref={preRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 m-0 overflow-hidden p-3.5 whitespace-pre font-mono text-[13px] leading-6"
          style={{ tabSize: 4 }}
        >
          <code>
            {tokens.map((tok, idx) => (
              <span key={idx} className={tokenClass(tok.kind)}>
                {tok.value}
              </span>
            ))}
            {value.endsWith("\n") ? " " : ""}
          </code>
        </pre>

        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          aria-label={
            locale === "zh"
              ? "TinyBlood 沙盒代码编辑器"
              : "TinyBlood sandbox code editor"
          }
          className="absolute inset-0 h-full w-full resize-none overflow-auto bg-transparent p-3.5 font-mono text-[13px] leading-6 text-transparent caret-zinc-900 dark:caret-zinc-100 outline-none whitespace-pre selection:bg-primary/30"
          style={{ tabSize: 4 }}
        />
      </div>
    </div>
  );
}
