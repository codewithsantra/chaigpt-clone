"use client";

import { Button } from "@/components/ui/button";
import { GitBranchPlusIcon, LoaderIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { branchAsNewChat } from "../actions/branch-as-chat";

type BranchFromMessageProps = {
  conversationId: string;
  messageId: string;
};

export function BranchFromMessage({
  conversationId,
  messageId,
}: BranchFromMessageProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const clicked = useRef(false);

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      title="Branch from here"
      className={`size-7 transition-opacity ${isPending ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}
      onClick={async () => {
        if (clicked.current) return;
        clicked.current = true;
        setIsPending(true);
        try {
          const newChatId = await branchAsNewChat(conversationId, messageId);
          router.push(`/c/${newChatId}`);
        } catch {
          toast.error("Could not create branch");
          clicked.current = false;
          setIsPending(false);
        }
      }}
      disabled={isPending}
    >
      {isPending ? (
        <LoaderIcon className="size-3.5 animate-spin" />
      ) : (
        <GitBranchPlusIcon className="size-3.5" />
      )}
    </Button>
  );
}
