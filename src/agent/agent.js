import { callGroq } from "../services/groq.js";
import { runCommand } from "../tools/shell.js";
import { tavilySearch } from "../tools/tavily.js";
import { formatOutput } from "../utils/formatter.js"; // ✅ new

// ✅ Persistent conversation history (context memory)
let conversationHistory = [];
let questionCount = 0;

function shouldForceSearch(input) {
  const keywords = [
    "latest", "news", "today", "current",
    "price", "weather", "stock", "score", "live",
  ];
  return keywords.some((k) => input.toLowerCase().includes(k));
}

export async function runAgent(userInput) {
  questionCount++;

  // ✅ Add user message to history
  conversationHistory.push({ role: "user", content: userInput });

  const raw = await callGroq(conversationHistory);

  let response;
  try {
    // Clean response in case model wraps in markdown
    const cleaned = raw.replace(/```json|```/g, "").trim();
    response = JSON.parse(cleaned);
  } catch (e) {
    return formatOutput({
      type: "error",
      question: userInput,
      answer: "Failed to parse model response.",
      raw,
    });
  }

  let finalAnswer = "";
  let source = response.sources || "knowledge";

  // 🖥️ COMMAND
  if (response.type === "command") {
    const output = await runCommand(response.command);
    finalAnswer = output;
    source = "terminal";

    // ✅ Save assistant response to history
    conversationHistory.push({
      role: "assistant",
      content: `Ran command: ${response.command}\nOutput: ${output}`,
    });

    return formatOutput({
      type: "command",
      question: userInput,
      answer: finalAnswer,
      command: response.command,
      reasoning: response.reasoning,
      source,
      confidence: response.confidence,
      questionCount,
    });
  }

  // 🌐 SEARCH
  if (response.type === "search" || shouldForceSearch(userInput)) {
    const result = await tavilySearch(userInput);
    finalAnswer = result;
    source = "web search (Tavily)";

    // ✅ Save to history with web context
    conversationHistory.push({
      role: "assistant",
      content: `Web search result for "${userInput}": ${result}`,
    });

    return formatOutput({
      type: "search",
      question: userInput,
      answer: finalAnswer,
      reasoning: response.reasoning,
      source,
      confidence: response.confidence,
      questionCount,
    });
  }

  // 🤖 NORMAL ANSWER
  finalAnswer = response.content;

  // ✅ Save to history
  conversationHistory.push({
    role: "assistant",
    content: finalAnswer,
  });

  return formatOutput({
    type: "answer",
    question: userInput,
    answer: finalAnswer,
    reasoning: response.reasoning,
    source,
    confidence: response.confidence,
    questionCount,
  });
}

// ✅ Export to allow clearing history from CLI
export function clearHistory() {
  conversationHistory = [];
  questionCount = 0;
}