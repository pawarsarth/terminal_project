const DIVIDER = "─".repeat(60);

const icons = {
  answer: "🤖",
  search: "🌐",
  command: "🖥️",
  error: "❌",
};

const confidenceColor = {
  high: "✅",
  medium: "⚠️",
  low: "🔴",
};

export function formatOutput({
  type,
  question,
  answer,
  command,
  reasoning,
  source,
  confidence,
  questionCount,
  raw,
}) {
  const icon = icons[type] || "🤖";
  const time = new Date().toLocaleTimeString();
  const conf = confidenceColor[confidence] || "";

  let output = `
${DIVIDER}
${icon}  Q${questionCount || ""}: ${question}
${DIVIDER}`;

  // Answer section
  output += `\n\n📝 Answer:\n   ${answer?.trim().replace(/\n/g, "\n   ")}`;

  // Command section
  if (command) {
    output += `\n\n💻 Command Run:\n   $ ${command}`;
  }

  // Metadata
  output += `\n\n${DIVIDER}`;
  if (source)     output += `\n📚 Source     : ${source}`;
  if (confidence) output += `\n${conf} Confidence : ${confidence}`;
  if (reasoning)  output += `\n💭 Reasoning  : ${reasoning}`;
  output += `\n🕐 Time       : ${time}`;
  output += `\n${DIVIDER}\n`;

  // Error raw dump
  if (type === "error" && raw) {
    output += `\nRaw Response:\n${raw}\n`;
  }

  return output;
}