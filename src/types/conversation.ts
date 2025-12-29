import { Message } from "./chat";

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
  totalTokens: number;
}

export interface ConversationsState {
  conversations: Conversation[];
  activeConversationId: string | null;
}

export function generateConversationTitle(firstMessage?: string): string {
  if (!firstMessage) return "Nueva conversación";

  // Take first 50 characters of the first message as title
  const title =
    firstMessage.length > 50
      ? firstMessage.substring(0, 50) + "..."
      : firstMessage;

  return title;
}

export function createNewConversation(): Conversation {
  return {
    id: crypto.randomUUID(),
    title: "Nueva conversación",
    messages: [],
    createdAt: new Date(),
    updatedAt: new Date(),
    totalTokens: 0,
  };
}
