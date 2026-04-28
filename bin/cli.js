#!/usr/bin/env node

import readline from "readline";
import { homedir } from "os";
import { join } from "path";
import { writeFileSync } from "fs";
import dotenv from "dotenv";
import { runAgent, clearHistory } from "../src/agent/agent.js";

const envPath = join(homedir(), ".yourai.env");
dotenv.config({ path: envPath });

async function setupKeys() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const ask = (q) => new Promise((res) => rl.question(q, res));

  console.log("🔑 First time setup — enter your API keys:");
  console.log("   Groq  → https://console.groq.com");
  console.log("   Tavily → https://app.tavily.com\n");

  const groq = await ask("Enter GROQ API Key: ");
  const tavily = await ask("Enter TAVILY API Key: ");

  writeFileSync(envPath, `GROQ_API_KEY=${groq}\nTAVILY_API_KEY=${tavily}\n`);
  process.env.GROQ_API_KEY = groq;
  process.env.TAVILY_API_KEY = tavily;

  rl.close();
  console.log("\n✅ Keys saved!\n");
}

if (!process.env.GROQ_API_KEY || !process.env.TAVILY_API_KEY) {
  await setupKeys();
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

console.log("🤖 AI CLI Agent — Structured Output + Memory");
console.log("   Commands: 'exit' | 'clear' (reset memory) | 'help'");
console.log("─".repeat(60) + "\n");

function ask() {
  rl.question("You > ", async (input) => {
    const trimmed = input.trim();

    if (!trimmed) return ask();

    if (trimmed.toLowerCase() === "exit") {
      console.log("\n👋 Goodbye!\n");
      rl.close();
      return;
    }

    if (trimmed.toLowerCase() === "clear") {
      clearHistory();
      console.log("🧹 Memory cleared! Starting fresh.\n");
      return ask();
    }

    if (trimmed.toLowerCase() === "help") {
      console.log(`
📖 Commands:
   exit  → quit the CLI
   clear → reset conversation memory
   help  → show this message
   Any other input → ask the AI
      `);
      return ask();
    }

    try {
      const response = await runAgent(trimmed);
      console.log(response);
    } catch (err) {
      console.log("❌ Error:", err.message);
    }

    ask();
  });
}

ask();