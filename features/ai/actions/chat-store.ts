"use server";

import { isTextUIPart, type UIMessage } from "ai";
import type { Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/db";

function getMessageText(message: UIMessage) {
  return message.parts.filter(isTextUIPart).map((part) => part.text).join("");
}

function toUIMessageParts(
  parts: Prisma.JsonValue | null,
  content: string
): UIMessage["parts"] {
  const stored = parts as UIMessage["parts"] | null;
  if (Array.isArray(stored) && stored.length > 0) {
    return stored;
  }
  return [{ type: "text", text: content }];
}

function mapRole(role: string): UIMessage["role"] {
  switch (role) {
    case "ASSISTANT":
      return "assistant";
    case "USER":
      return "user";
    default:
      return "user";
  }
}

export async function loadChatMessages(
  conversationId: string
): Promise<UIMessage[]> {
  const rows = await prisma.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: "asc" },
  });

  return rows.map((row) => ({
    id: row.id,
    role: mapRole(row.role),
    parts: toUIMessageParts(row.parts, row.content),
  }));
}

type SaveChatMessagesOptions = {
  updateTitle?: boolean;
};

export async function saveChatMessages(
  conversationId: string,
  messages: UIMessage[],
  options: SaveChatMessagesOptions = {}
) {
  const { updateTitle = true } = options;

  const upserts = messages
    .filter((m) => m.role !== "system")
    .map((message) => {
      const content = getMessageText(message);
      const role = message.role === "assistant" ? "ASSISTANT" : "USER";
      return prisma.message.upsert({
        where: { id: message.id },
        create: {
          id: message.id,
          conversationId,
          role,
          status: "COMPLETE",
          content,
          parts: message.parts as Prisma.InputJsonValue,
        },
        update: {
          content,
          parts: message.parts as Prisma.InputJsonValue,
          status: "COMPLETE",
        },
      });
    });

  const firstUser = messages.find((message) => message.role === "user");
  const firstUserText = firstUser ? getMessageText(firstUser).trim() : "";

  if (updateTitle && firstUserText) {
    await prisma.$transaction([
      ...upserts,
      prisma.$executeRaw`
        UPDATE "Conversation"
        SET "lastMessageAt" = NOW(),
            "title" = CASE WHEN "title" = 'New Chat' THEN ${firstUserText.slice(0, 48)} ELSE "title" END
        WHERE "id" = ${conversationId}
      `,
    ]);
  } else {
    await prisma.$transaction([
      ...upserts,
      prisma.conversation.update({
        where: { id: conversationId },
        data: { lastMessageAt: new Date() },
      }),
    ]);
  }
}
