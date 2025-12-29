import { useEffect, useRef } from "react";
import { Message as MessageType } from "../types/chat";
import { Message } from "./Message";
import { MessageInput } from "./MessageInput";
import { TypingIndicator } from "./TypingIndicator";
import { TokenStats } from "./TokenStats";
import { Trash2, Zap, AlertTriangle } from "lucide-react";

interface ChatProps {
  messages: MessageType[];
  isLoading: boolean;
  error: string | null;
  conversationTitle: string;
  totalTokens: number;
  onSendMessage: (message: string) => void;
  onClearMessages: () => void;
}

export function Chat({
  messages,
  isLoading,
  error,
  conversationTitle,
  totalTokens,
  onSendMessage,
  onClearMessages,
}: ChatProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Check if approaching limits (70% of TPM or TPD)
  const TPM_LIMIT = 12000;
  const TPD_LIMIT = 100000;
  const validTotalTokens = totalTokens || 0;
  const isApproachingLimit =
    validTotalTokens > TPM_LIMIT * 0.7 || validTotalTokens > TPD_LIMIT * 0.7;
  const isAtLimit =
    validTotalTokens > TPM_LIMIT * 0.9 || validTotalTokens > TPD_LIMIT * 0.9;

  return (
    <div className="flex flex-col h-screen bg-black">
      {/* Header */}
      <header className="border-b border-[#222] px-6 py-4">
        <div className="flex items-center justify-between max-w-3xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 bg-white flex items-center justify-center">
              <Zap className="w-4 h-4 text-black" />
            </div>
            <div>
              <h1 className="text-xs font-mono text-white uppercase tracking-wider">
                {conversationTitle}
              </h1>
              <div className="flex items-center gap-3 mt-0.5">
                <p className="text-xs text-[#666] font-mono">GROQ LPU</p>
                {validTotalTokens > 0 && (
                  <>
                    <span className="text-[#444]">•</span>
                    <TokenStats totalTokens={validTotalTokens} />
                    {isApproachingLimit && (
                      <>
                        <span className="text-[#444]">•</span>
                        <div className="flex items-center gap-1">
                          <AlertTriangle
                            className={`w-3 h-3 ${isAtLimit ? "text-red-500 animate-pulse" : "text-yellow-500"}`}
                          />
                          <span
                            className={`text-xs font-mono uppercase tracking-wide ${isAtLimit ? "text-red-500" : "text-yellow-500"}`}
                          >
                            {isAtLimit ? "LIMIT REACHED" : "APPROACHING LIMIT"}
                          </span>
                        </div>
                      </>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
          <button
            onClick={onClearMessages}
            className="px-3 py-1.5 text-xs text-[#666] hover:text-white hover:bg-[#111] transition-colors font-mono uppercase tracking-wide border border-transparent hover:border-[#222] flex items-center gap-2"
          >
            <Trash2 className="w-3 h-3" />
            CLEAR
          </button>
        </div>
      </header>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto custom-scrollbar flex justify-center">
        <div
          className={
            messages.length === 0
              ? "h-full flex items-center justify-center w-full"
              : "w-full max-w-3xl"
          }
        >
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center px-6">
              <div className="w-16 h-16 bg-white flex items-center justify-center mb-6 border border-white">
                <Zap className="w-8 h-8 text-black" />
              </div>
              <h2 className="text-sm font-mono uppercase tracking-wider text-white mb-3">
                READY FOR INFERENCE
              </h2>
              <p className="text-xs text-[#666] max-w-md font-mono mb-8">
                Start a conversation with AI. Powered by Groq's LPU technology.
              </p>
              <div className="flex flex-col gap-2 w-full max-w-md">
                <button
                  onClick={() => onSendMessage("What can you help me with?")}
                  className="w-full px-4 py-3 bg-[#111] border border-[#222] hover:border-[#333] text-left text-xs text-[#999] hover:text-white transition-colors font-mono"
                >
                  → What can you help me with?
                </button>
                <button
                  onClick={() => onSendMessage("Tell me a fun fact")}
                  className="w-full px-4 py-3 bg-[#111] border border-[#222] hover:border-[#333] text-left text-xs text-[#999] hover:text-white transition-colors font-mono"
                >
                  → Tell me a fun fact
                </button>
                <button
                  onClick={() => onSendMessage("Help me write code")}
                  className="w-full px-4 py-3 bg-[#111] border border-[#222] hover:border-[#333] text-left text-xs text-[#999] hover:text-white transition-colors font-mono"
                >
                  → Help me write code
                </button>
              </div>
            </div>
          ) : (
            <div className="px-6 py-8">
              {messages.map((message) => (
                <Message key={message.id} message={message} />
              ))}
              {isLoading && <TypingIndicator />}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="pb-4 w-full flex justify-center">
          <div className="max-w-3xl w-full px-6">
            <div className="px-4 py-3 bg-[#111] border border-[#333] flex items-start gap-3">
              <div className="text-xs font-mono text-[#666]">[ERROR]</div>
              <div className="flex-1">
                <p className="text-xs text-white font-mono">{error}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Input */}
      <div className="pb-6 flex justify-center">
        <div className="max-w-3xl w-full px-6">
          <MessageInput
            onSendMessage={onSendMessage}
            disabled={isLoading}
            placeholder="Message..."
          />
        </div>
      </div>
    </div>
  );
}
