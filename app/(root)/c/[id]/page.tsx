import { loadChatMessages } from '@/features/ai/actions/chat-store';
import { getConversation } from '@/features/conversation/actions/conversation-actions';
import { ConversationView } from '@/features/conversation/components/conversation-view';
import { notFound } from 'next/navigation';

type ConversationPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ q?: string }>;
};

const page = async ({ params, searchParams }: ConversationPageProps) => {
  const { id } = await params;
  const { q } = await searchParams;

  const [conversation, initialMessages] = await Promise.all([
    getConversation(id).catch(() => null),
    loadChatMessages(id),
  ]);

  if (!conversation) notFound();

  return (
    <ConversationView
      key={id}
      conversationId={id}
      initialMessages={initialMessages}
      initialQuery={q}
    />
  );
};

export default page;
