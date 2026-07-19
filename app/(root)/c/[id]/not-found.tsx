"use client";

import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { MessageSquareOffIcon } from "lucide-react";
import Link from "next/link";

export default function ChatNotFound() {
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3">
        <SidebarTrigger />
        <Separator orientation="vertical" className="mx-1 h-4" />
        <h1 className="truncate text-sm font-medium">Not Found</h1>
      </header>

      <div className="flex flex-1 flex-col items-center justify-center gap-4">
        <MessageSquareOffIcon className="size-12 text-muted-foreground" />
        <h2 className="text-lg font-semibold">Chat not found</h2>
        <p className="text-sm text-muted-foreground">
          This conversation may have been deleted or doesn&apos;t exist.
        </p>
        <Button nativeButton={false} render={<Link href="/" />}>
          Start a new chat
        </Button>
      </div>
    </div>
  );
}
