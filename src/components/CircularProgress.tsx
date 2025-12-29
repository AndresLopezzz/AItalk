interface CircularProgressProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
  showPercentage?: boolean;
}

export function CircularProgress({
  percentage,
  size = 80,
  strokeWidth = 6,
  className = "",
  showPercentage = true,
}: CircularProgressProps) {
  const validPercentage = Math.min(Math.max(percentage || 0, 0), 100);
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (validPercentage / 100) * circumference;

  // Determine color based on percentage
  const getColor = () => {
    if (validPercentage >= 90) return "#ef4444"; // red-500
    if (validPercentage >= 70) return "#eab308"; // yellow-500
    return "#ffffff"; // white
  };

  const color = getColor();

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#222"
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="square"
          className="transition-all duration-500 ease-out"
        />
      </svg>
      {showPercentage && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center font-mono"
          style={{ color }}
        >
          <span className="text-sm font-bold leading-none">
            {validPercentage.toFixed(0)}%
          </span>
        </div>
      )}
    </div>
  );
}
