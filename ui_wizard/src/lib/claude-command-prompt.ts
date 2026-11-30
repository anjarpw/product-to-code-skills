export type SettingValue = string | number | boolean | null | undefined;




export function composeClaudeCommandArgs(setting: Record<string, SettingValue>, prompt: string): string[] {
  const args:string[] = []
  for (const [key, value] of Object.entries(setting)) {
    if (value === true) {
      args.push(`--${key}`);
    } else if (value !== false && value != null) {
      args.push(`--${key}`, String(value));
    }
  }

  // Escape backslashes first, then double quotes
  const escapedPrompt = prompt.replace(/\\/g, '\\\\').replace(/"/g, '\\"');

  return ['-p', ...args, `"${escapedPrompt}"`]
    .filter(Boolean)
}
