import { streamReply, type Message, type StreamEvent } from "../provider/anthropic.js";
import { buildSystemPrompt } from "./systemPrompt.js";

/**
 * The agent core: one running conversation, one entry point for a turn.
 * Text, voice, and heartbeat-initiated turns should all call `send` on the
 * same Agent instance rather than reimplementing this loop.
 */
export class Agent {
  private history: Message[] = [];
  private readonly systemPrompt = buildSystemPrompt();

  /**
   * Send one user turn through the agent and stream the reply. The full
   * reply is appended to history once streaming completes, so the next
   * call sees it as prior context.
   */
  async *send(userText: string): AsyncGenerator<StreamEvent> {
    this.history.push({ role: "user", content: userText });

    let fullText = "";
    try {
      for await (const event of streamReply(this.history, this.systemPrompt)) {
        if (event.type === "done") {
          fullText = event.fullText;
        }
        yield event;
      }
    } catch (err) {
      // Don't leave a dangling user turn with no reply in history.
      this.history.pop();
      throw err;
    }

    this.history.push({ role: "assistant", content: fullText });
  }
}
