import "dotenv/config";

export async function tavilySearch(query) {
  const res = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      api_key: process.env.TAVILY_API_KEY,
      query: query,
      search_depth: "advanced",
      include_answer: true,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Tavily API Error: ${errText}`);
  }

  const data = await res.json();

  return data.answer || JSON.stringify(data.results, null, 2);
}