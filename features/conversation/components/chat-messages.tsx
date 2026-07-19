"use client";

import { isTextUIPart, type UIMessage } from "ai";
import type { ChatStatus } from "ai";

import {
  Conversation,
  ConversationContent,
} from "@/components/ai-elements/conversation";
import {
  Message,
  MessageContent,
  MessageResponse,
} from "@/components/ai-elements/message";
import { Loader } from "@/components/ai-elements/loader";
import { ToolCallDisplay } from "./tool-call-display";
import { BranchFromMessage } from "@/features/branches/components/branch-from-message";

function getMessageText(message: UIMessage) {
  return message.parts
    .filter(isTextUIPart)
    .map((part) => part.text)
    .join("");
}

function isToolPart(part: { type: string }): boolean {
  return (
    part.type.startsWith("tool-") || part.type === "dynamic-tool"
  );
}

type ChatMessagesProps = {
  messages: UIMessage[];
  status: ChatStatus;
  conversationId?: string;
};

export function ChatMessages({
  messages,
  status,
  conversationId,
}: ChatMessagesProps) {
  const isWaiting =
    status === "submitted" && messages.at(-1)?.role === "user";

  return (
    <Conversation>
      <ConversationContent className="py-8">
        {messages.map((message) => (
          <Message key={message.id} from={message.role}>
            <MessageContent>
              {message.parts.map((part, idx) => {
                if (part.type === "text" && part.text) {
                  return (
                    <MessageResponse key={`${message.id}-text-${idx}`}>
                      {part.text}
                    </MessageResponse>
                  );
                }
                if (isToolPart(part)) {
                  return (
                    <ToolCallDisplay
                      key={`${message.id}-tool-${idx}`}
                      toolInvocation={part}
                    />
                  );
                }
                return null;
              })}
              {message.parts.length === 0 && (
                <MessageResponse>{getMessageText(message)}</MessageResponse>
              )}
            </MessageContent>
            {conversationId && (
              <div className="flex items-center gap-1">
                <BranchFromMessage
                  conversationId={conversationId}
                  messageId={message.id}
                />
              </div>
            )}
          </Message>
        ))}

        {isWaiting ? (
          <Message from="assistant">
            <MessageContent>
              <Loader />
            </MessageContent>
          </Message>
        ) : null}
      </ConversationContent>
    </Conversation>
  );
}
