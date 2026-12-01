/** Parsed JSON written as an indented, YAML-like tree. For reading only, not for parsing back. */
export function toYaml(value: unknown): string {
  return lines(value).join("\n");
}

const isNested = (value: unknown): value is object =>
  typeof value === "object" && value !== null && Object.keys(value).length > 0;

function scalar(value: unknown): string {
  if (Array.isArray(value)) return "[]";
  if (typeof value === "object" && value !== null) return "{}";
  return String(value);
}

function lines(value: unknown): string[] {
  // The following lines of a long text are indented under its first line.
  if (!isNested(value)) return scalar(value).split("\n").map((line, i) => (i === 0 ? line : `  ${line}`));

  if (Array.isArray(value)) {
    return value.flatMap((item) => {
      const [first, ...rest] = lines(item);
      return [`- ${first}`, ...rest.map((line) => `  ${line}`)];
    });
  }

  return Object.entries(value).flatMap(([key, child]) => {
    const written = lines(child);
    if (isNested(child)) return [`${key}:`, ...written.map((line) => `  ${line}`)];
    const [first, ...rest] = written;
    return [`${key}: ${first}`, ...rest];
  });
}
