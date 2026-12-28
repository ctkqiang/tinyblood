import { useMemo, useRef, type KeyboardEvent, type UIEvent } from "react";
import { tokenClass, tokenizeBlood } from "@/lib/highlight";

interface BloodEditorProps {
  value: string;
  onChange: (next: string) => void;
  faultLines?: number[];
}

export function BloodEditor({
  value,
  onChange,
  faultLines = [],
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
    <div className="relative flex w-full h-[320px] overflow-hidden bg-[#0c0e14] font-mono text-[13px] leading-6">
      <div
        ref={gutterRef}
        aria-hidden="true"
        className="w-12 shrink-0 select-none overflow-hidden border-r border-zinc-800/90 bg-[#090b10] px-3 py-3.5 text-right text-zinc-600"
      >
        {lines.map((_, idx) => {
          const lineNo = idx + 1;
          const isFault = faultSet.has(lineNo);
          return (
            <div
              key={lineNo}
              className={isFault ? "text-red-400 font-bold" : undefined}
            >
              {lineNo}
            </div>
          );
        })}
      </div>

      <div className="relative flex-1 overflow-hidden">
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
          aria-label="TinyBlood sandbox code editor"
          className="absolute inset-0 h-full w-full resize-none overflow-auto bg-transparent p-3.5 font-mono text-[13px] leading-6 text-transparent caret-zinc-100 outline-none whitespace-pre selection:bg-primary/35"
          style={{ tabSize: 4 }}
        />
      </div>
    </div>
  );
}
