import { useState, FormEvent, KeyboardEvent } from "react";
import { Send } from "lucide-react";

interface MessageInputProps {
  onSendMessage: (message: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export function MessageInput({
  onSendMessage,
  disabled = false,
  placeholder = "Message...",
}: MessageInputProps) {
  const [input, setInput] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (input.trim() && !disabled) {
      onSendMessage(input);
      setInput("");
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative">
      <div className="relative bg-black border border-[#222] overflow-hidden focus-within:border-white transition-colors">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={placeholder}
          rows={1}
          className="w-full resize-none px-4 py-3 pr-12 bg-black focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed text-white placeholder-[#666] font-mono text-sm"
          style={{
            minHeight: "52px",
            maxHeight: "200px",
          }}
        />
        <button
          type="submit"
          disabled={disabled || !input.trim()}
          className="absolute right-2 bottom-2 bg-white hover:bg-[#eee] disabled:bg-[#333] text-black p-2 disabled:cursor-not-allowed transition-colors border border-white disabled:border-[#333]"
          title="Send message"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
      <p className="text-xs text-[#666] mt-2 font-mono">
        <kbd className="px-1 py-0.5 bg-[#111] border border-[#222] text-[#999]">
          ENTER
        </kbd>{" "}
        TO SEND •{" "}
        <kbd className="px-1 py-0.5 bg-[#111] border border-[#222] text-[#999]">
          SHIFT+ENTER
        </kbd>{" "}
        FOR NEW LINE
      </p>
    </form>
  );
}
