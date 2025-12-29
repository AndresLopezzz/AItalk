import { Activity, Clock, Calendar } from "lucide-react";
import { cn } from "../lib/utils";
import { CircularProgress } from "./CircularProgress";

interface RateLimitsProps {
  totalTokens: number;
  className?: string;
}

export function RateLimits({ totalTokens = 0, className }: RateLimitsProps) {
  // Groq free tier limits for llama-3.3-70b-versatile
  const TPM_LIMIT = 12000; // Tokens per minute
  const TPD_LIMIT = 100000; // Tokens per day

  // Calculate percentages (for current session tokens)
  const tpmPercentage = Math.min((totalTokens / TPM_LIMIT) * 100, 100);
  const tpdPercentage = Math.min((totalTokens / TPD_LIMIT) * 100, 100);

  // Determine warning levels
  const isWarningTPM = tpmPercentage > 70;
  const isCriticalTPM = tpmPercentage > 90;
  const isWarningTPD = tpdPercentage > 70;
  const isCriticalTPD = tpdPercentage > 90;

  return (
    <div className={cn("space-y-3", className)}>
      {/* Header */}
      <div className="flex items-center gap-2 text-xs font-mono text-[#666] uppercase tracking-wide px-1">
        <Activity className="w-3 h-3" />
        <span>RATE LIMITS</span>
      </div>

      {/* Circular Progress Indicators */}
      <div className="grid grid-cols-2 gap-3">
        {/* Tokens Per Minute */}
        <div className="flex flex-col items-center px-2 py-3 bg-[#111] border border-[#222]">
          <CircularProgress
            percentage={tpmPercentage}
            size={64}
            strokeWidth={4}
          />
          <div className="mt-2 text-center">
            <div className="flex items-center justify-center gap-1 text-xs font-mono mb-1">
              <Clock className="w-3 h-3 text-[#666]" />
              <span
                className={cn(
                  "uppercase tracking-wide text-[10px]",
                  isCriticalTPM
                    ? "text-red-500"
                    : isWarningTPM
                      ? "text-yellow-500"
                      : "text-[#666]",
                )}
              >
                TPM
              </span>
            </div>
            <div
              className={cn(
                "text-[10px] font-mono",
                isCriticalTPM
                  ? "text-red-500"
                  : isWarningTPM
                    ? "text-yellow-500"
                    : "text-white",
              )}
            >
              {totalTokens.toLocaleString()}
            </div>
            <div className="text-[9px] font-mono text-[#444]">
              / {TPM_LIMIT.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Tokens Per Day */}
        <div className="flex flex-col items-center px-2 py-3 bg-[#111] border border-[#222]">
          <CircularProgress
            percentage={tpdPercentage}
            size={64}
            strokeWidth={4}
          />
          <div className="mt-2 text-center">
            <div className="flex items-center justify-center gap-1 text-xs font-mono mb-1">
              <Calendar className="w-3 h-3 text-[#666]" />
              <span
                className={cn(
                  "uppercase tracking-wide text-[10px]",
                  isCriticalTPD
                    ? "text-red-500"
                    : isWarningTPD
                      ? "text-yellow-500"
                      : "text-[#666]",
                )}
              >
                TPD
              </span>
            </div>
            <div
              className={cn(
                "text-[10px] font-mono",
                isCriticalTPD
                  ? "text-red-500"
                  : isWarningTPD
                    ? "text-yellow-500"
                    : "text-white",
              )}
            >
              {totalTokens.toLocaleString()}
            </div>
            <div className="text-[9px] font-mono text-[#444]">
              / {TPD_LIMIT.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* Info text */}
      <div className="text-[10px] text-[#444] font-mono px-1 pt-1">
        <p>FREE TIER • LLAMA-3.3-70B</p>
        <p className="mt-0.5">30 RPM • 1,000 RPD</p>
      </div>
    </div>
  );
}
