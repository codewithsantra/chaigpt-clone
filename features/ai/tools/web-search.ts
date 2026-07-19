import { tool } from "ai";
import { z } from "zod";

export const webSearchTool = tool({
  description:
    "Search the web for current information. Use this when you need up-to-date information that you don't have in your training data, such as current events, recent news, live data, or anything that might have changed after your knowledge cutoff.",
  inputSchema: z.object({
    query: z.string().describe("The search query to look up on the web"),
  }),
  execute: async (input) => {
    const apiKey = process.env.TAVILY_API_KEY;

    if (!apiKey) {
      return {
        results: [] as { title: string; url: string; snippet: string }[],
        error: "Web search is not configured. TAVILY_API_KEY is missing.",
      };
    }

    try {
      const response = await fetch("https://api.tavily.com/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          api_key: apiKey,
          query: input.query,
          search_depth: "basic",
          include_answer: true,
          max_results: 5,
        }),
      });

      if (!response.ok) {
        throw new Error(`Search API returned ${response.status}`);
      }

      const data = await response.json();

      return {
        answer: (data.answer || null) as string | null,
        results: ((data.results || []) as { title: string; url: string; content: string }[]).map(
          (r) => ({
            title: r.title,
            url: r.url,
            snippet: r.content,
          })
        ),
      };
    } catch (error) {
      return {
        results: [] as { title: string; url: string; snippet: string }[],
        error: `Search failed: ${error instanceof Error ? error.message : "Unknown error"}`,
      };
    }
  },
});
