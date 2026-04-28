import "dotenv/config";

export async function callGroq(messages) {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile", // ✅ valid groq model
      temperature: 0.7,
      messages: [
        {
          role: "system",
          content: `
You are a smart AI CLI agent with memory of the full conversation.

STRICT RULES:
- If query needs real-time info (news, latest, weather, stock, current events) → type: "search"
- If user asks to run a terminal command → type: "command"  
- Otherwise → type: "answer"
- ALWAYS remember context from previous messages in the conversation.

ALWAYS return ONLY valid JSON. No extra text, no markdown.

Format:
{
  "type": "answer | command | search",
  "content": "your detailed response here",
  "command": "shell command if needed, else empty string",
  "reasoning": "short reason for your choice",
  "sources": "web | knowledge | command",
  "confidence": "high | medium | low"
}
          `,
        },
        ...messages,
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Groq API Error: ${errText}`);
  }

  const data = await res.json();
  return data.choices[0].message.content;
}