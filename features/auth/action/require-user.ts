"use server"

import { cache } from "react";
import { prisma } from "@/lib/db";
import { auth } from "@clerk/nextjs/server";

type CachedUser = Awaited<ReturnType<typeof prisma.user.findUniqueOrThrow>>;

const USER_CACHE_TTL_MS = 5 * 60 * 1000;
const userCache = new Map<string, { user: CachedUser; expiresAt: number }>();

const _requireUser = cache(async () => {
    const { userId } = await auth.protect();

    const cached = userCache.get(userId);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.user;
    }

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      throw new Error("User not found. Complete onboarding first.");
    }

    userCache.set(userId, { user, expiresAt: Date.now() + USER_CACHE_TTL_MS });
    return user;
});

export async function requireUser() {
    return _requireUser();
}
  