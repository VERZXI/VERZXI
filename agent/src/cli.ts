import * as readline from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { Brain } from "./brain.js";

async function main() {
  const brain = new Brain();
  const rl = readline.createInterface({ input: stdin, output: stdout });

  console.log("Jarvis is ready. Type a message, or /exit to quit.\n");

  while (true) {
    let raw: string;
    try {
      raw = await rl.question("you> ");
    } catch {
      break; // input stream closed (e.g. Ctrl+D or EOF) — exit cleanly
    }
    const input = raw.trim();
    if (!input) continue;
    if (input === "/exit") break;

    stdout.write("jarvis> ");
    try {
      const reply = await brain.respond(input, (delta) => {
        stdout.write(delta);
      });
      if (!reply) stdout.write("(no reply)");
      stdout.write("\n\n");
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      stdout.write(`\n[Jarvis hit a problem and couldn't respond: ${message}]\n\n`);
    }
  }

  rl.close();
}

main();
