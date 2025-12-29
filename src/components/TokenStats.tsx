import { Activity } from "lucide-react";
import { cn } from "../lib/utils";

interface TokenStatsProps {
  totalTokens: number;
  className?: string;
}

export function TokenStats({ totalTokens = 0, className }: TokenStatsProps) {
  // Groq free tier limits for llama-3.3-70b-versatile
  const TPM_LIMIT = 12000; // Tokens per minute
  const TPD_LIMIT = 100000; // Tokens per day

  // Ensure totalTokens is a valid number
  const validTokens = totalTokens || 0;

  // Calculate percentage of minute limit (most relevant for display)
  const percentageOfMinute = (validTokens / TPM_LIMIT) * 100;

  // Determine if we're approaching limits
  const isWarning = percentageOfMinute > 70;
  const isCritical = percentageOfMinute > 90;

  return (
    <div
      className={cn(
        "flex items-center gap-2 text-xs font-mono",
        isCritical
          ? "text-red-500"
          : isWarning
            ? "text-yellow-500"
            : "text-[#666]",
        className,
      )}
    >
      <Activity className="w-3 h-3" />
      <span className="uppercase tracking-wide">
        {validTokens.toLocaleString()} TOKENS
      </span>
      <span className="text-[#444]">/ {TPM_LIMIT.toLocaleString()} TPM</span>
    </div>
  );
}
