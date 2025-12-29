import { Conversation } from '../types/conversation';

const STORAGE_KEY = 'aitalk_conversations';

export interface StorageData {
  conversations: Conversation[];
  activeConversationId: string | null;
}

/**
 * Load conversations from localStorage
 */
export function loadConversations(): StorageData {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      return {
        conversations: [],
        activeConversationId: null,
      };
    }

    const parsed = JSON.parse(data);

    // Convert date strings back to Date objects
    const conversations = parsed.conversations.map((conv: any) => ({
      ...conv,
      createdAt: new Date(conv.createdAt),
      updatedAt: new Date(conv.updatedAt),
      messages: conv.messages.map((msg: any) => ({
        ...msg,
        timestamp: new Date(msg.timestamp),
      })),
    }));

    return {
      conversations,
      activeConversationId: parsed.activeConversationId,
    };
  } catch (error) {
    console.error('Error loading conversations from localStorage:', error);
    return {
      conversations: [],
      activeConversationId: null,
    };
  }
}

/**
 * Save conversations to localStorage
 */
export function saveConversations(data: StorageData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving conversations to localStorage:', error);
  }
}

/**
 * Clear all conversations from localStorage
 */
export function clearConversations(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Error clearing conversations from localStorage:', error);
  }
}
