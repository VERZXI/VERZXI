import Anthropic from "@anthropic-ai/sdk";
import { config } from "../config.js";

/**
 * The thin seam between the agent core and the model provider. Nothing
 * outside this file should import from "@anthropic-ai/sdk" directly — swap
 * providers by rewriting this one module.
 */

export interface Message {
  role: "user" | "assistant";
  content: string;
}

export type StreamEvent =
  | { type: "text"; text: string }
  | { type: "done"; fullText: string };

export class ProviderError extends Error {}

let client: Anthropic | undefined;

function getClient(): Anthropic {
  if (!client) {
    client = new Anthropic({ apiKey: config.anthropicApiKey() });
  }
  return client;
}

/**
 * Send a conversation to the model and stream the reply back turn by turn.
 * Callers get text as it's generated, plus a final "done" event with the
 * full text assembled.
 */
export async function* streamReply(
  history: Message[],
  systemPrompt: string,
): AsyncGenerator<StreamEvent> {
  let stream;
  try {
    stream = getClient().messages.stream({
      model: config.model,
      max_tokens: 1024,
      system: systemPrompt,
      messages: history,
    });
  } catch (err) {
    throw new ProviderError(describeError(err));
  }

  let fullText = "";
  try {
    for await (const event of stream) {
      if (
        event.type === "content_block_delta" &&
        event.delta.type === "text_delta"
      ) {
        fullText += event.delta.text;
        yield { type: "text", text: event.delta.text };
      }
    }
  } catch (err) {
    throw new ProviderError(describeError(err));
  }

  yield { type: "done", fullText };
}

function describeError(err: unknown): string {
  if (err instanceof Anthropic.APIError) {
    return `Model provider error (${err.status ?? "network"}): ${err.message}`;
  }
  if (err instanceof Error) {
    return `Model provider error: ${err.message}`;
  }
  return "Model provider error: unknown failure.";
}
