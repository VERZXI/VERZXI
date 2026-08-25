import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { Agent } from "./agent/loop.js";
import { config } from "./config.js";
import { ProviderError } from "./provider/anthropic.js";

async function main() {
  // Fail fast and clearly if the API key isn't set, rather than partway
  // through the first turn.
  try {
    config.anthropicApiKey();
  } catch (err) {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  }

  const agent = new Agent();
  const rl = readline.createInterface({ input: stdin, output: stdout });

  console.log(`${config.assistantName} is online. Type a message, or "exit" to quit.\n`);

  while (true) {
    let raw: string;
    try {
      raw = await rl.question("you> ");
    } catch {
      // stdin closed (EOF/Ctrl-D) while we were waiting for input — end the
      // session cleanly instead of crashing on a closed readline interface.
      break;
    }
    const input = raw.trim();
    if (!input) continue;
    if (input.toLowerCase() === "exit" || input.toLowerCase() === "quit") {
      break;
    }

    stdout.write(`${config.assistantName}> `);
    try {
      for await (const event of agent.send(input)) {
        if (event.type === "text") {
          stdout.write(event.text);
        }
      }
      stdout.write("\n\n");
    } catch (err) {
      if (err instanceof ProviderError) {
        stdout.write(`\n[${err.message}. Try again in a moment.]\n\n`);
      } else {
        stdout.write(`\n[Unexpected error: ${err instanceof Error ? err.message : err}]\n\n`);
      }
    }
  }

  rl.close();
  console.log("Goodbye.");
}

main();
