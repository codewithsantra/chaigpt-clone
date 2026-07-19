"use client";

import { ChatEmpty } from "@/features/conversation/components/chat-empty";
import { ChatComposer } from "@/features/conversation/components/chat-composer";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { startNewChat } from "@/features/home/actions/start-new-chat";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function HomePage() {
  const [isSending, setIsSending] = useState(false);
  const router = useRouter();

  async function handleSend(text: string) {
    setIsSending(true);
    try {
      const conversationId = await startNewChat();
      router.push(`/c/${conversationId}?q=${encodeURIComponent(text)}`);
    } catch {
      toast.error("Could not create chat");
      setIsSending(false);
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3">
        <SidebarTrigger />
        <Separator orientation="vertical" className="mx-1 h-4" />
        <h1 className="truncate text-sm font-medium">ChaiGPT</h1>
      </header>

      <ChatEmpty />

      <ChatComposer
        onSend={handleSend}
        isSending={isSending}
        autoFocus
      />
    </div>
  );
}
