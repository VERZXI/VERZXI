import { sendMessage } from "./provider/anthropic.js";
import { buildSystemPrompt } from "./systemPrompt.js";
import type { ConversationTurn, ToolDefinition } from "./types.js";

// The single entry point every interface (text, voice, heartbeat) drives a
// turn through. Whatever brings the input in — typed, transcribed, or
// heartbeat-generated — calls respond() and gets the same reasoning.
export class Brain {
  private history: ConversationTurn[] = [];
  private tools: ToolDefinition[] = [];

  async respond(
    userInput: string,
    onTextDelta?: (delta: string) => void
  ): Promise<string> {
    this.history.push({ role: "user", content: userInput });

    let response;
    try {
      response = await sendMessage(this.history, {
        systemPrompt: buildSystemPrompt(),
        tools: this.tools,
        onTextDelta,
      });
    } catch (error) {
      // Don't poison history with a turn that never got a reply.
      this.history.pop();
      throw error;
    }

    this.history.push({ role: "assistant", content: response.text });
    return response.text;
  }
}
