import Anthropic from "@anthropic-ai/sdk";
import { config } from "../config.js";
import type {
  ConversationTurn,
  ProviderResponse,
  SendMessageOptions,
  ToolCallRequest,
} from "../types.js";

const client = new Anthropic({ apiKey: config.anthropicApiKey });

const MAX_TOKENS = 1024;

// The one seam the rest of the app talks to. Everything else calls this
// function and never touches the Anthropic SDK directly, so swapping models
// or providers later is a one-file change.
export async function sendMessage(
  history: ConversationTurn[],
  options: SendMessageOptions
): Promise<ProviderResponse> {
  const tools = (options.tools ?? []).map((tool) => ({
    name: tool.name,
    description: tool.description,
    input_schema: tool.inputSchema as Anthropic.Tool["input_schema"],
  }));

  let stream;
  try {
    stream = client.messages.stream({
      model: config.model,
      max_tokens: MAX_TOKENS,
      system: options.systemPrompt,
      messages: history.map((turn) => ({
        role: turn.role,
        content: turn.content,
      })),
      tools: tools.length > 0 ? tools : undefined,
    });
  } catch (error) {
    throw new Error(`Jarvis couldn't reach the model: ${describe(error)}`);
  }

  stream.on("text", (delta) => {
    options.onTextDelta?.(delta);
  });

  let finalMessage;
  try {
    finalMessage = await stream.finalMessage();
  } catch (error) {
    throw new Error(`Jarvis couldn't reach the model: ${describe(error)}`);
  }

  const text = finalMessage.content
    .filter((block): block is Anthropic.TextBlock => block.type === "text")
    .map((block) => block.text)
    .join("");

  const toolCalls: ToolCallRequest[] = finalMessage.content
    .filter((block): block is Anthropic.ToolUseBlock => block.type === "tool_use")
    .map((block) => ({
      id: block.id,
      name: block.name,
      input: block.input as Record<string, unknown>,
    }));

  if (toolCalls.length > 0) {
    return { type: "tool_use", text, toolCalls };
  }
  return { type: "text", text };
}

function describe(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}
