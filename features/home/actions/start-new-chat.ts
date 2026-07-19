"use server";

import { requireUser } from "@/features/auth/action/require-user";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";

export async function startNewChat() {
  const user = await requireUser();

  const conversation = await prisma.conversation.create({
    data: {
      userId: user.id,
      title: "New Chat",
    },
  });

  return conversation.id;
}

export async function startNewChatAndRedirect(query: string) {
  const user = await requireUser();

  const conversation = await prisma.conversation.create({
    data: {
      userId: user.id,
      title: "New Chat",
    },
  });

  redirect(`/c/${conversation.id}?q=${encodeURIComponent(query)}`);
}
