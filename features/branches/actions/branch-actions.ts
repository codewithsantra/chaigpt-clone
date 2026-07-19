"use server";

import { requireUser } from "@/features/auth/action/require-user";
import { prisma } from "@/lib/db";

export type BranchItem = {
  id: string;
  name: string;
  conversationId: string;
  parentBranchId: string | null;
  branchPointMessageId: string | null;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
};

async function assertOwnsConversation(conversationId: string, userId: string) {
  const conversation = await prisma.conversation.findFirst({
    where: { id: conversationId, userId },
  });
  if (!conversation) throw new Error("Conversation not found");
  return conversation;
}

export async function listBranches(conversationId: string): Promise<BranchItem[]> {
  const user = await requireUser();
  await assertOwnsConversation(conversationId, user.id);

  const branches = await prisma.branch.findMany({
    where: { conversationId },
    orderBy: { createdAt: "asc" },
    include: { _count: { select: { messages: true } } },
  });

  return branches.map((b) => ({
    id: b.id,
    name: b.name,
    conversationId: b.conversationId,
    parentBranchId: b.parentBranchId,
    branchPointMessageId: b.branchPointMessageId,
    createdAt: b.createdAt.toISOString(),
    updatedAt: b.updatedAt.toISOString(),
    messageCount: b._count.messages,
  }));
}

export async function createBranch(
  conversationId: string,
  opts: { name?: string; parentBranchId?: string; branchPointMessageId?: string }
): Promise<BranchItem> {
  const user = await requireUser();
  await assertOwnsConversation(conversationId, user.id);

  const existing = await prisma.branch.findMany({
    where: { conversationId },
    select: { id: true },
  });

  const branch = await prisma.branch.create({
    data: {
      conversationId,
      name: opts.name || `Branch ${existing.length + 1}`,
      parentBranchId: opts.parentBranchId || null,
      branchPointMessageId: opts.branchPointMessageId || null,
    },
    include: { _count: { select: { messages: true } } },
  });

  if (opts.branchPointMessageId && opts.parentBranchId) {
    const parentMessages = await prisma.message.findMany({
      where: { branchId: opts.parentBranchId },
      orderBy: { createdAt: "asc" },
    });

    const branchPointIdx = parentMessages.findIndex(
      (m) => m.id === opts.branchPointMessageId
    );

    if (branchPointIdx >= 0) {
      const messagesToCopy = parentMessages.slice(0, branchPointIdx + 1);
      for (const msg of messagesToCopy) {
        await prisma.message.create({
          data: {
            conversationId,
            branchId: branch.id,
            role: msg.role,
            status: msg.status,
            content: msg.content,
            parts: msg.parts ?? undefined,
            metadata: msg.metadata ?? undefined,
          },
        });
      }
    }
  } else if (opts.branchPointMessageId && !opts.parentBranchId) {
    const mainMessages = await prisma.message.findMany({
      where: { conversationId, branchId: null },
      orderBy: { createdAt: "asc" },
    });

    const branchPointIdx = mainMessages.findIndex(
      (m) => m.id === opts.branchPointMessageId
    );

    if (branchPointIdx >= 0) {
      const messagesToCopy = mainMessages.slice(0, branchPointIdx + 1);
      for (const msg of messagesToCopy) {
        await prisma.message.create({
          data: {
            conversationId,
            branchId: branch.id,
            role: msg.role,
            status: msg.status,
            content: msg.content,
            parts: msg.parts ?? undefined,
            metadata: msg.metadata ?? undefined,
          },
        });
      }
    }
  }

  const updatedBranch = await prisma.branch.findUniqueOrThrow({
    where: { id: branch.id },
    include: { _count: { select: { messages: true } } },
  });

  return {
    id: updatedBranch.id,
    name: updatedBranch.name,
    conversationId: updatedBranch.conversationId,
    parentBranchId: updatedBranch.parentBranchId,
    branchPointMessageId: updatedBranch.branchPointMessageId,
    createdAt: updatedBranch.createdAt.toISOString(),
    updatedAt: updatedBranch.updatedAt.toISOString(),
    messageCount: updatedBranch._count.messages,
  };
}

export async function renameBranch(branchId: string, name: string) {
  const user = await requireUser();
  const branch = await prisma.branch.findUnique({
    where: { id: branchId },
    include: { conversation: true },
  });
  if (!branch || branch.conversation.userId !== user.id) {
    throw new Error("Branch not found");
  }

  const updated = await prisma.branch.update({
    where: { id: branchId },
    data: { name: name.trim() || "Unnamed" },
    include: { _count: { select: { messages: true } } },
  });

  return {
    id: updated.id,
    name: updated.name,
    conversationId: updated.conversationId,
    parentBranchId: updated.parentBranchId,
    branchPointMessageId: updated.branchPointMessageId,
    createdAt: updated.createdAt.toISOString(),
    updatedAt: updated.updatedAt.toISOString(),
    messageCount: updated._count.messages,
  };
}

export async function deleteBranch(branchId: string) {
  const user = await requireUser();
  const branch = await prisma.branch.findUnique({
    where: { id: branchId },
    include: { conversation: true },
  });
  if (!branch || branch.conversation.userId !== user.id) {
    throw new Error("Branch not found");
  }

  await prisma.message.deleteMany({ where: { branchId } });
  await prisma.branch.delete({ where: { id: branchId } });

  return { id: branchId, conversationId: branch.conversationId };
}

export async function getBranchMessages(branchId: string) {
  const user = await requireUser();
  const branch = await prisma.branch.findUnique({
    where: { id: branchId },
    include: { conversation: true },
  });
  if (!branch || branch.conversation.userId !== user.id) {
    throw new Error("Branch not found");
  }

  const rows = await prisma.message.findMany({
    where: { branchId },
    orderBy: { createdAt: "asc" },
  });

  return rows.map((row) => ({
    id: row.id,
    role: row.role === "ASSISTANT" ? ("assistant" as const) : ("user" as const),
    parts: Array.isArray(row.parts) && (row.parts as unknown[]).length > 0
      ? (row.parts as { type: string; text: string }[])
      : [{ type: "text" as const, text: row.content }],
  }));
}
