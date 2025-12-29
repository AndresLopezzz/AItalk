import { Conversation } from "../types/conversation";
import { Plus, Trash2, MessageSquare, X, Menu, Activity } from "lucide-react";
import { cn } from "../lib/utils";
import { useState, useMemo } from "react";
import { RateLimits } from "./RateLimits";

interface SidebarProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onNewConversation: () => void;
  onDeleteConversation: (id: string) => void;
  onClearAll: () => void;
}

export function Sidebar({
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewConversation,
  onDeleteConversation,
  onClearAll,
}: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Calculate total tokens across all conversations
  const totalTokensUsed = useMemo(() => {
    return conversations.reduce((sum, conv) => sum + conv.totalTokens, 0);
  }, [conversations]);

  if (isCollapsed) {
    return (
      <div className="w-12 bg-black border-r border-[#222] flex flex-col h-screen items-center py-4">
        <button
          onClick={() => setIsCollapsed(false)}
          className="p-2 hover:bg-[#111] transition-colors border border-transparent hover:border-[#222]"
          title="Expand sidebar"
        >
          <Menu className="w-4 h-4 text-white" />
        </button>
        <button
          onClick={onNewConversation}
          className="p-2 mt-4 hover:bg-[#111] transition-colors border border-transparent hover:border-[#222]"
          title="New chat"
        >
          <Plus className="w-4 h-4 text-white" />
        </button>
      </div>
    );
  }

  return (
    <div className="w-64 bg-black border-r border-[#222] flex flex-col h-screen">
      {/* Header */}
      <div className="p-4 border-b border-[#222]">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-sm font-mono uppercase tracking-wider text-white">
              AITALK
            </h1>
            <p className="text-xs text-[#666] mt-1">GROQ INFERENCE</p>
          </div>
          <button
            onClick={() => setIsCollapsed(true)}
            className="p-1 hover:bg-[#111] transition-colors border border-transparent hover:border-[#222]"
            title="Collapse sidebar"
          >
            <X className="w-4 h-4 text-[#666] hover:text-white" />
          </button>
        </div>

        <button
          onClick={onNewConversation}
          className="w-full bg-white hover:bg-[#eee] text-black px-3 py-2 text-xs font-mono uppercase tracking-wide transition-colors flex items-center justify-center gap-2 border border-white"
        >
          <Plus className="w-3 h-3" />
          NEW CHAT
        </button>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
        {conversations.length === 0 ? (
          <div className="text-center text-[#666] mt-8 px-4">
            <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-xs font-mono">NO CONVERSATIONS</p>
          </div>
        ) : (
          <div className="space-y-1">
            {conversations.map((conversation) => (
              <div
                key={conversation.id}
                className={cn(
                  "group relative p-3 cursor-pointer transition-colors border",
                  activeConversationId === conversation.id
                    ? "bg-[#111] border-[#333]"
                    : "border-transparent hover:border-[#222] hover:bg-[#0a0a0a]",
                )}
                onClick={() => onSelectConversation(conversation.id)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xs font-mono truncate text-white uppercase tracking-wide">
                      {conversation.title}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-[#666] mt-1 font-mono">
                      <span>{conversation.messages.length}</span>
                      <span>•</span>
                      <span>
                        {new Date(conversation.updatedAt).toLocaleDateString(
                          "en-US",
                          {
                            month: "short",
                            day: "numeric",
                          },
                        )}
                      </span>
                    </div>
                    {conversation.totalTokens > 0 && (
                      <div className="flex items-center gap-1 text-xs text-[#444] mt-1 font-mono">
                        <Activity className="w-3 h-3" />
                        <span>{conversation.totalTokens.toLocaleString()}</span>
                      </div>
                    )}
                  </div>

                  {/* Delete button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm("Delete this conversation?")) {
                        onDeleteConversation(conversation.id);
                      }
                    }}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-[#222] text-[#666] hover:text-white"
                    title="Delete conversation"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-[#222] space-y-3">
        {/* Rate Limits Display */}
        <RateLimits totalTokens={totalTokensUsed} />

        <button
          onClick={() => {
            if (confirm("Clear all conversations?")) {
              onClearAll();
            }
          }}
          className="w-full text-xs text-[#666] hover:text-white px-3 py-2 hover:bg-[#111] transition-colors font-mono uppercase tracking-wide border border-transparent hover:border-[#222] flex items-center justify-center gap-2"
        >
          <Trash2 className="w-3 h-3" />
          CLEAR ALL
        </button>

        <div className="text-xs text-[#444] text-center pt-1 font-mono">
          <p>POWERED BY GROQ LPU</p>
        </div>
      </div>
    </div>
  );
}
