# ChaiGPT - AI Chat with Web Search & Branching

A production-grade ChatGPT clone built with Next.js 16, featuring real-time streaming, AI tool calling (web search), and conversation branching.

## Live Demo

[Deployed URL](https://your-deployment-url.vercel.app)

## Features

### Phase 1: AI Tool Calling (Web Search)
- **Automatic tool invocation** — The LLM decides when to search the web based on the user's question
- **Real-time streaming** — Tool execution status and final response are streamed to the user
- **Visual indicators** — Shows search state (searching, completed, error) with source links
- **Database persistence** — Tool calls and results are stored as part of the message history
- **Error handling** — Graceful fallback when search fails or API key is not configured

### Phase 2: Chat Branching
- **Branch from any message** — Hover over any message to create a new branch from that point
- **Independent histories** — Each branch maintains its own conversation after the branch point
- **Branch navigation** — Switch between branches via the tab bar below the header
- **Rename/Delete branches** — Full branch management via dropdown menus
- **Shared context** — Branches inherit messages up to the branching point

### Additional Features
- **Rate limiting** — 5 requests per minute per user to prevent abuse
- **Real-time streaming** — Token-by-token response streaming via Vercel AI SDK
- **Authentication** — Clerk-based auth with user sync to PostgreSQL
- **Markdown rendering** — Code highlighting, LaTeX math, Mermaid diagrams
- **Dark/Light theme** — System-aware theme with manual toggle
- **Responsive UI** — Mobile-friendly sidebar and chat interface

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| AI | Vercel AI SDK v7 + OpenAI GPT-4o-mini |
| Web Search | Tavily Search API |
| Database | PostgreSQL (Neon) |
| ORM | Prisma 7 |
| Auth | Clerk |
| UI | shadcn/ui + Tailwind CSS v4 |
| State | TanStack React Query |

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL database (Neon recommended)
- Clerk account
- OpenAI API key
- Tavily API key (free at https://tavily.com)

### Installation

```bash
git clone https://github.com/your-username/chatgpt-clone.git
cd chatgpt-clone
npm install
```

### Environment Setup

Copy the example env file and fill in your credentials:

```bash
cp .env.example .env
```

Required variables:
- `DATABASE_URL` — PostgreSQL connection string
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` — Clerk frontend key
- `CLERK_SECRET_KEY` — Clerk backend secret
- `OPENAI_API_KEY` — OpenAI API key
- `TAVILY_API_KEY` — Tavily web search API key

### Database Setup

```bash
npx prisma db push
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production Build

```bash
npm run build
npm start
```

## Project Structure

```
├── app/
│   ├── api/chat/          # Streaming chat API with tool calling & rate limiting
│   ├── (auth)/            # Sign-in pages
│   └── (root)/            # Authenticated app routes
├── features/
│   ├── ai/               # AI model config, tools, chat store
│   │   └── tools/        # Web search tool definition
│   ├── branches/         # Branch CRUD, hooks, UI components
│   ├── conversation/     # Conversation management & chat UI
│   └── messages/         # Message CRUD actions
├── components/
│   ├── ai-elements/      # Reusable chat message components
│   └── ui/               # shadcn/ui components
├── lib/
│   ├── db.ts             # Prisma client singleton
│   └── rate-limit.ts     # In-memory rate limiter
└── prisma/
    └── schema.prisma     # Database schema with Branch model
```

## Architecture

### Tool Calling Flow
1. User sends a message
2. LLM evaluates if web search is needed
3. If yes, the tool is invoked and results stream to the client
4. LLM generates final answer incorporating search results
5. Full message (including tool invocation parts) is persisted to database

### Branching Model
- Each conversation can have multiple branches
- A branch references its parent branch and the message it branched from
- Messages up to the branch point are copied into the new branch
- Each branch can independently continue the conversation via the chat API

### Rate Limiting
- In-memory sliding window (60-second window, 5 requests max)
- Keyed by authenticated user ID
- Returns HTTP 429 when limit exceeded

## Deployment

Deploy to Vercel:

```bash
npx vercel
```

Ensure all environment variables are configured in the Vercel dashboard.

## Demo Video

[Watch the demo](https://your-demo-video-link)
