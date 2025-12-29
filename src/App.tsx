import { Chat } from "./components/Chat";
import { Sidebar } from "./components/Sidebar";
import { useConversations } from "./hooks/useConversations";
import { useChat } from "./hooks/useChat";
import { useEffect, useRef } from "react";

function App() {
  const {
    conversations,
    activeConversationId,
    activeConversation,
    createConversation,
    deleteConversation,
    switchConversation,
    updateConversationMessages,
    clearAllConversations,
  } = useConversations();

  const {
    messages,
    isLoading,
    error,
    totalTokens,
    sendMessage,
    clearMessages,
    setMessages,
  } = useChat({
    stream: true,
    model: "llama-3.3-70b-versatile",
    systemPrompt: "Eres un asistente útil y amigable que habla español.",
    initialMessages: [],
  });

  const isInitialMount = useRef(true);
  const previousConversationId = useRef<string | null>(null);

  // Load messages when switching conversations
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (activeConversationId !== previousConversationId.current) {
      previousConversationId.current = activeConversationId;

      if (activeConversation) {
        setMessages(activeConversation.messages);
      } else {
        setMessages([]);
      }
    }
  }, [activeConversationId, activeConversation?.id]);

  // Save messages to conversation (only when messages actually change)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    if (activeConversationId && messages.length > 0) {
      const timeoutId = setTimeout(() => {
        updateConversationMessages(activeConversationId, messages);
      }, 300);

      return () => clearTimeout(timeoutId);
    }
  }, [messages.length, activeConversationId]);

  const handleClearMessages = () => {
    if (confirm("¿Limpiar todos los mensajes de esta conversación?")) {
      clearMessages();
      if (activeConversationId) {
        updateConversationMessages(activeConversationId, []);
      }
    }
  };

  const handleNewConversation = () => {
    createConversation();
  };

  return (
    <div className="flex h-screen">
      <Sidebar
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={switchConversation}
        onNewConversation={handleNewConversation}
        onDeleteConversation={deleteConversation}
        onClearAll={clearAllConversations}
      />
      <div className="flex-1">
        <Chat
          messages={messages}
          isLoading={isLoading}
          error={error}
          conversationTitle={activeConversation?.title || "Nueva conversación"}
          totalTokens={totalTokens}
          onSendMessage={sendMessage}
          onClearMessages={handleClearMessages}
        />
      </div>
    </div>
  );
}

export default App;
