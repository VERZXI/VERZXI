export interface ConversationTurn {
  role: "user" | "assistant";
  content: string;
}

// Defined now (per Tier 1 guidance) so the provider seam doesn't need to
// change shape when Tier 2 registers real tools. Unused until then.
export interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  run: (input: Record<string, unknown>) => Promise<string>;
}

export interface ToolCallRequest {
  id: string;
  name: string;
  input: Record<string, unknown>;
}

export type ProviderResponse =
  | { type: "text"; text: string }
  | { type: "tool_use"; text: string; toolCalls: ToolCallRequest[] };

export interface SendMessageOptions {
  systemPrompt: string;
  tools?: ToolDefinition[];
  onTextDelta?: (delta: string) => void;
}
