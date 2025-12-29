import { useState, useCallback, useRef } from "react";
import { Message, ChatState } from "../types/chat";
import {
  sendChatMessage,
  streamChatMessage,
  ApiMessage,
} from "../services/api";

interface UseChatOptions {
  initialMessages?: Message[];
  systemPrompt?: string;
  model?: string;
  temperature?: number;
  max_tokens?: number;
  stream?: boolean;
}

export function useChat(options: UseChatOptions = {}) {
  const {
    initialMessages = [],
    systemPrompt = "Eres un asistente útil y amigable.",
    model = "llama-3.3-70b-versatile",
    temperature = 0.7,
    max_tokens = 1024,
    stream = true,
  } = options;

  const [state, setState] = useState<ChatState>({
    messages: initialMessages,
    isLoading: false,
    error: null,
    totalTokens: 0,
  });

  const abortControllerRef = useRef<AbortController | null>(null);

  const setMessages = useCallback((messages: Message[]) => {
    setState((prev) => ({
      ...prev,
      messages,
    }));
  }, []);

  const addMessage = useCallback(
    (message: Omit<Message, "id" | "timestamp">) => {
      const newMessage: Message = {
        ...message,
        id: crypto.randomUUID(),
        timestamp: new Date(),
      };

      setState((prev) => ({
        ...prev,
        messages: [...prev.messages, newMessage],
      }));

      return newMessage;
    },
    [],
  );

  const updateLastMessage = useCallback((content: string) => {
    setState((prev) => {
      const messages = [...prev.messages];
      const lastMessage = messages[messages.length - 1];

      if (lastMessage && lastMessage.role === "assistant") {
        lastMessage.content = content;
      }

      return { ...prev, messages };
    });
  }, []);

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || state.isLoading) return;

      // Add user message
      const userMessage = addMessage({
        role: "user",
        content: content.trim(),
      });

      setState((prev) => ({ ...prev, isLoading: true, error: null }));

      try {
        // Prepare messages for API
        const apiMessages: ApiMessage[] = [
          { role: "system", content: systemPrompt },
          ...state.messages.map((msg) => ({
            role: msg.role as "user" | "assistant" | "system",
            content: msg.content,
          })),
          { role: "user", content: content.trim() },
        ];

        if (stream) {
          // Create empty assistant message for streaming
          let assistantMessageId: string | null = null;
          const assistantMessage = addMessage({
            role: "assistant",
            content: "",
          });
          assistantMessageId = assistantMessage.id;

          let fullContent = "";
          let usageData = null;

          // Stream the response
          for await (const chunk of streamChatMessage({
            messages: apiMessages,
            model,
            temperature,
            max_tokens,
          })) {
            if (chunk.content) {
              fullContent += chunk.content;
              updateLastMessage(fullContent);
            } else if (chunk.usage) {
              usageData = chunk.usage;
            }
          }

          // Update the message with usage data and update total tokens
          if (usageData && assistantMessageId) {
            setState((prev) => ({
              ...prev,
              messages: prev.messages.map((msg) =>
                msg.id === assistantMessageId
                  ? { ...msg, usage: usageData }
                  : msg,
              ),
              totalTokens: prev.totalTokens + usageData.total_tokens,
            }));
          }
        } else {
          // Get complete response
          const response = await sendChatMessage({
            messages: apiMessages,
            model,
            temperature,
            max_tokens,
          });

          addMessage({
            role: "assistant",
            content: response.message.content,
            usage: response.usage,
          });

          // Update total tokens
          if (response.usage) {
            setState((prev) => ({
              ...prev,
              totalTokens: prev.totalTokens + response.usage.total_tokens,
            }));
          }
        }

        setState((prev) => ({ ...prev, isLoading: false }));
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "Error desconocido";

        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: errorMessage,
        }));

        // Add error message to chat
        addMessage({
          role: "assistant",
          content: `Lo siento, hubo un error: ${errorMessage}`,
        });
      }
    },
    [
      state.messages,
      state.isLoading,
      addMessage,
      updateLastMessage,
      systemPrompt,
      model,
      temperature,
      max_tokens,
      stream,
    ],
  );

  const clearMessages = useCallback(() => {
    setState({
      messages: [],
      isLoading: false,
      error: null,
      totalTokens: 0,
    });
  }, []);

  const stopGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  }, []);

  return {
    messages: state.messages,
    isLoading: state.isLoading,
    error: state.error,
    totalTokens: state.totalTokens,
    sendMessage,
    clearMessages,
    stopGeneration,
    setMessages,
  };
}
