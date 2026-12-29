export type TokenKind =
  | "keyword"
  | "type"
  | "variant"
  | "string"
  | "number"
  | "function"
  | "punctuation"
  | "plain";

export interface HighlightToken {
  kind: TokenKind;
  value: string;
}

const BLOOD_KEYWORDS = new Set([
  "namespace",
  "pub",
  "priv",
  "fn",
  "let",
  "mut",
  "move",
  "provide",
  "needs",
  "fails",
  "service",
  "layer",
  "struct",
  "enum",
  "match",
  "if",
  "else",
  "for",
  "in",
  "while",
  "loop",
  "return",
  "break",
  "continue",
  "try",
  "catch",
  "fail",
  "test",
  "assert",
  "defer",
  "errdefer",
  "const",
  "type",
  "trait",
  "impl",
  "is",
  "view",
  "true",
  "false",
]);

const BLOOD_PRIMITIVES = new Set([
  "u8",
  "u16",
  "u32",
  "u64",
  "i8",
  "i16",
  "i32",
  "i64",
  "f32",
  "f64",
  "bool",
  "str",
]);

export function tokenizeBlood(source: string): HighlightToken[] {
  const tokens: HighlightToken[] = [];
  const len = source.length;
  let i = 0;

  while (i < len) {
    const ch = source[i];

    if (ch === '"') {
      let j = i + 1;
      while (j < len) {
        if (source[j] === "\\" && j + 1 < len) {
          j += 2;
        } else if (source[j] === '"') {
          j += 1;
          break;
        } else {
          j += 1;
        }
      }
      tokens.push({ kind: "string", value: source.slice(i, j) });
      i = j;
      continue;
    }

    if (ch === "." && i + 1 < len && /[A-Z]/.test(source[i + 1])) {
      let j = i + 2;
      while (j < len && /[A-Za-z0-9_]/.test(source[j])) {
        j += 1;
      }
      const prev = i > 0 ? source[i - 1] : "";
      if (!/[A-Za-z0-9_)\]]/.test(prev)) {
        tokens.push({ kind: "variant", value: source.slice(i, j) });
        i = j;
        continue;
      }
    }

    if (/[0-9]/.test(ch) && (i === 0 || !/[A-Za-z0-9_]/.test(source[i - 1]))) {
      let j = i + 1;
      while (j < len && /[0-9a-fA-FxX._]/.test(source[j])) {
        j += 1;
      }
      tokens.push({ kind: "number", value: source.slice(i, j) });
      i = j;
      continue;
    }

    if (/[A-Za-z_]/.test(ch)) {
      let j = i + 1;
      while (j < len && /[A-Za-z0-9_]/.test(source[j])) {
        j += 1;
      }
      const word = source.slice(i, j);
      let k = j;
      while (k < len && source[k] === " ") {
        k += 1;
      }
      const isCall = k < len && source[k] === "(";

      if (BLOOD_KEYWORDS.has(word)) {
        tokens.push({ kind: "keyword", value: word });
      } else if (BLOOD_PRIMITIVES.has(word) || /^[A-Z][A-Za-z0-9_]*$/.test(word)) {
        tokens.push({ kind: "type", value: word });
      } else if (isCall) {
        tokens.push({ kind: "function", value: word });
      } else {
        tokens.push({ kind: "plain", value: word });
      }
      i = j;
      continue;
    }

    if (/[{}()[\],;:?@=<>+\-*/&|!]/.test(ch)) {
      tokens.push({ kind: "punctuation", value: ch });
      i += 1;
      continue;
    }

    let j = i + 1;
    while (
      j < len &&
      !/["0-9A-Za-z_.{}()[\],;:?@=<>+\-*/&|!]/.test(source[j])
    ) {
      j += 1;
    }
    tokens.push({ kind: "plain", value: source.slice(i, j) });
    i = j;
  }

  return tokens;
}

export function tokenClass(kind: TokenKind): string {
  switch (kind) {
    case "keyword":
      return "text-rose-700 dark:text-rose-400 font-medium";
    case "type":
      return "text-sky-700 dark:text-sky-300";
    case "variant":
      return "text-fuchsia-700 dark:text-fuchsia-400";
    case "string":
      return "text-emerald-700 dark:text-emerald-300";
    case "number":
      return "text-amber-700 dark:text-amber-300";
    case "function":
      return "text-indigo-700 dark:text-indigo-300";
    case "punctuation":
      return "text-zinc-500 dark:text-zinc-400";
    case "plain":
      return "text-zinc-900 dark:text-zinc-100";
  }
}
