export interface TokenUsage {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
}

export interface Message {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: Date;
  usage?: TokenUsage;
}

export interface ChatRequest {
  messages: Message[];
  model?: string;
  temperature?: number;
  max_tokens?: number;
}

export interface ChatResponse {
  message: Message;
  model: string;
  usage?: TokenUsage;
}

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  totalTokens: number;
}
