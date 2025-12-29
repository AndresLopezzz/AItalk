import { useState, useCallback, useEffect, useRef } from "react";
import {
  Conversation,
  createNewConversation,
  generateConversationTitle,
} from "../types/conversation";
import { Message } from "../types/chat";
import { loadConversations, saveConversations } from "../utils/localStorage";

export function useConversations() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<
    string | null
  >(null);

  // Load conversations from localStorage on mount
  useEffect(() => {
    const data = loadConversations();
    setConversations(data.conversations);
    setActiveConversationId(data.activeConversationId);

    // If no conversations, create a new one
    if (data.conversations.length === 0) {
      const newConv = createNewConversation();
      setConversations([newConv]);
      setActiveConversationId(newConv.id);
    }
  }, []);

  // Save to localStorage whenever conversations or activeId changes
  useEffect(() => {
    if (conversations.length > 0) {
      saveConversations({ conversations, activeConversationId });
    }
  }, [conversations, activeConversationId]);

  const getActiveConversation = useCallback((): Conversation | null => {
    return (
      conversations.find((conv) => conv.id === activeConversationId) || null
    );
  }, [conversations, activeConversationId]);

  const createConversation = useCallback(() => {
    const newConv = createNewConversation();
    setConversations((prev) => [newConv, ...prev]);
    setActiveConversationId(newConv.id);
    return newConv;
  }, []);

  const deleteConversation = useCallback(
    (id: string) => {
      setConversations((prev) => {
        const filtered = prev.filter((conv) => conv.id !== id);

        // If deleting active conversation, switch to another one
        if (id === activeConversationId) {
          if (filtered.length > 0) {
            setActiveConversationId(filtered[0].id);
          } else {
            // No conversations left, create a new one
            const newConv = createNewConversation();
            setActiveConversationId(newConv.id);
            return [newConv];
          }
        }

        return filtered;
      });
    },
    [activeConversationId],
  );

  const switchConversation = useCallback(
    (id: string) => {
      const exists = conversations.find((conv) => conv.id === id);
      if (exists) {
        setActiveConversationId(id);
      }
    },
    [conversations],
  );

  const updateConversationMessages = useCallback(
    (id: string, messages: Message[]) => {
      setConversations((prev) => {
        const conv = prev.find((c) => c.id === id);
        if (!conv) return prev;

        // Check if messages actually changed
        if (
          conv.messages.length === messages.length &&
          conv.messages.every((msg, i) => msg.id === messages[i]?.id)
        ) {
          return prev;
        }

        return prev.map((c) => {
          if (c.id === id) {
            // Update title if it's the first message
            const title =
              messages.length > 0 && c.title === "Nueva conversación"
                ? generateConversationTitle(messages[0].content)
                : c.title;

            // Calculate total tokens from all messages
            const totalTokens = messages.reduce((sum, msg) => {
              return sum + (msg.usage?.total_tokens || 0);
            }, 0);

            return {
              ...c,
              messages: [...messages],
              title,
              totalTokens,
              updatedAt: new Date(),
            };
          }
          return c;
        });
      });
    },
    [],
  );

  const renameConversation = useCallback((id: string, newTitle: string) => {
    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id === id) {
          return {
            ...conv,
            title: newTitle,
            updatedAt: new Date(),
          };
        }
        return conv;
      }),
    );
  }, []);

  const clearAllConversations = useCallback(() => {
    const newConv = createNewConversation();
    setConversations([newConv]);
    setActiveConversationId(newConv.id);
  }, []);

  return {
    conversations,
    activeConversationId,
    activeConversation: getActiveConversation(),
    createConversation,
    deleteConversation,
    switchConversation,
    updateConversationMessages,
    renameConversation,
    clearAllConversations,
  };
}
