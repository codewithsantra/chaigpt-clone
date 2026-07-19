import { loadChatMessages, saveChatMessages } from "@/features/ai/actions/chat-store";
import { getChatModel } from "@/features/ai/utils/model";
import { webSearchTool } from "@/features/ai/tools/web-search";
import { requireUser } from "@/features/auth/action/require-user";
import { prisma } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import {
  convertToModelMessages,
  createIdGenerator,
  createUIMessageStreamResponse,
  isStepCount,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from "ai";

export async function POST(req: Request) {
  const [user, body] = await Promise.all([requireUser(), req.json()]);

  const { success } = rateLimit(user.id);
  if (!success) {
    return new Response("Rate limit exceeded. Please wait a moment before sending another message.", {
      status: 429,
    });
  }

  const { message, id }: { message: UIMessage; id: string } = body;

  if (!message || !id) {
    return new Response("Missing message or conversation id", { status: 400 });
  }

  const [conversation, previousMessages] = await Promise.all([
    prisma.conversation.findFirst({ where: { id, userId: user.id } }),
    loadChatMessages(id),
  ]);

  if (!conversation) {
    return new Response("Conversation not found", { status: 404 });
  }

  const alreadySaved = previousMessages.some(
    (storedMessage) => storedMessage.id === message.id
  );

  const messages = alreadySaved ? previousMessages : [...previousMessages, message];

  if (!alreadySaved) {
    await saveChatMessages(id, [message]);
  }

  const result = streamText({
    model: getChatModel(conversation.model),
    system:
      conversation.systemPrompt ??
      "You are ChaiGpt, a helpful assistant. You have access to a web search tool. Use it when the user asks about current events, recent news, real-time data, or anything you're unsure about. Always cite your sources when using search results.",
    messages: await convertToModelMessages(messages),
    tools: { webSearch: webSearchTool },
    stopWhen: isStepCount(3),
  });

  result.consumeStream();

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      originalMessages: messages,
      generateMessageId: createIdGenerator({ prefix: "msg", size: 16 }),
      onEnd: async ({ messages: finalMessages }) => {
        try {
          await saveChatMessages(id, finalMessages, { updateTitle: false });
        } catch (error) {
          console.error(error);
        }
      },
    }),
  });
}
