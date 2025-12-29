import { Message as MessageType } from "../types/chat";
import { User, Zap } from "lucide-react";
import { cn } from "../lib/utils";
import { MarkdownContent } from "./MarkdownContent";

interface MessageProps {
  message: MessageType;
}

export function Message({ message }: MessageProps) {
  const isUser = message.role === "user";

  return (
    <div
      className={cn(
        "flex gap-4 mb-6 animate-fade-in",
        isUser && "flex-row-reverse",
      )}
    >
      {/* Avatar */}
      <div className="flex-shrink-0">
        <div
          className={cn(
            "w-8 h-8 flex items-center justify-center border",
            isUser ? "bg-black border-white" : "bg-white border-white",
          )}
        >
          {isUser ? (
            <User className="w-4 h-4 text-white" />
          ) : (
            <Zap className="w-4 h-4 text-black" />
          )}
        </div>
      </div>

      {/* Message Content */}
      <div className="flex-1 max-w-[85%]">
        <div
          className={cn(
            "px-4 py-3 border",
            isUser
              ? "bg-[#111] border-[#333] text-white"
              : "bg-black border-[#222] text-white",
          )}
        >
          <div className="text-sm leading-relaxed">
            {message.role === "assistant" ? (
              <MarkdownContent content={message.content} />
            ) : (
              <div className="font-mono whitespace-pre-wrap break-words">
                {message.content}
              </div>
            )}
          </div>
        </div>
        <div
          className={cn(
            "text-xs mt-1.5 px-1 font-mono text-[#666]",
            isUser ? "text-right" : "text-left",
          )}
        >
          {new Date(message.timestamp).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </div>
      </div>
    </div>
  );
}
