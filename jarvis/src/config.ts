import "dotenv/config";

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing required environment variable ${name}. Copy .env.example to .env and fill it in.`,
    );
  }
  return value;
}

export const config = {
  assistantName: process.env.ASSISTANT_NAME || "Jarvis",
  anthropicApiKey: () => required("ANTHROPIC_API_KEY"),
  model: process.env.ANTHROPIC_MODEL || "claude-sonnet-5",
};
