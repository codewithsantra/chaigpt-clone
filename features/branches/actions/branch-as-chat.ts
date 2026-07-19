"use server";

import { requireUser } from "@/features/auth/action/require-user";
import { prisma } from "@/lib/db";

export async function branchAsNewChat(
  conversationId: string,
  branchPointMessageId: string
) {
  const user = await requireUser();

  const source = await prisma.conversation.findFirst({
    where: { id: conversationId, userId: user.id },
  });
  if (!source) throw new Error("Conversation not found");

  const messages = await prisma.message.findMany({
    where: { conversationId, branchId: null },
    orderBy: { createdAt: "asc" },
  });

  const branchPointIdx = messages.findIndex(
    (m) => m.id === branchPointMessageId
  );
  if (branchPointIdx < 0) throw new Error("Message not found");

  let endIdx = branchPointIdx + 1;
  const branchMsg = messages[branchPointIdx];
  if (branchMsg.role === "USER" && messages[branchPointIdx + 1]?.role === "ASSISTANT") {
    endIdx = branchPointIdx + 2;
  }

  const messagesToCopy = messages.slice(0, endIdx);

  const newConversation = await prisma.conversation.create({
    data: {
      userId: user.id,
      title: source.title,
      model: source.model,
      systemPrompt: source.systemPrompt,
    },
  });

  await prisma.$transaction(
    messagesToCopy.map((msg) =>
      prisma.message.create({
        data: {
          conversationId: newConversation.id,
          role: msg.role,
          status: msg.status,
          content: msg.content,
          parts: msg.parts ?? undefined,
          metadata: msg.metadata ?? undefined,
        },
      })
    )
  );

  return newConversation.id;
}
