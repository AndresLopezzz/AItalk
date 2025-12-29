import { Zap } from "lucide-react";

export function TypingIndicator() {
  return (
    <div className="flex gap-4 mb-6 animate-fade-in">
      {/* Avatar */}
      <div className="flex-shrink-0">
        <div className="w-8 h-8 bg-white border border-white flex items-center justify-center">
          <Zap className="w-4 h-4 text-black" />
        </div>
      </div>

      {/* Typing Animation */}
      <div className="flex-1 max-w-[85%]">
        <div className="px-4 py-3 bg-black border border-[#222]">
          <div className="flex items-center gap-2">
            <div
              className="w-1.5 h-1.5 bg-white animate-bounce"
              style={{ animationDelay: "0ms", animationDuration: "1s" }}
            ></div>
            <div
              className="w-1.5 h-1.5 bg-white animate-bounce"
              style={{ animationDelay: "150ms", animationDuration: "1s" }}
            ></div>
            <div
              className="w-1.5 h-1.5 bg-white animate-bounce"
              style={{ animationDelay: "300ms", animationDuration: "1s" }}
            ></div>
          </div>
        </div>
        <div className="text-xs text-[#666] mt-1.5 px-1 font-mono">
          GENERATING...
        </div>
      </div>
    </div>
  );
}
