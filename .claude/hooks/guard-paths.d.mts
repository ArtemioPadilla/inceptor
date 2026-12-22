/** Decide one tool call: the reason to block it, or null. Throws on input it cannot read. */
export function check(
  input: { tool_name?: string; tool_input?: object; agent_type?: string | null; cwd?: string },
  root: string,
): string | null;
