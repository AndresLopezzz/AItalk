const API_BASE_URL = "http://localhost:3001";

export interface ApiMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface ChatOptions {
  messages: ApiMessage[];
  model?: string;
  temperature?: number;
  max_tokens?: number;
}

export interface ChatResponse {
  message: {
    id: string;
    role: string;
    content: string;
    timestamp: string;
  };
  model: string;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

/**
 * Send a chat message and get a complete response
 */
export async function sendChatMessage(
  options: ChatOptions,
): Promise<ChatResponse> {
  const response = await fetch(`${API_BASE_URL}/api/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(options),
  });

  if (!response.ok) {
    const error = await response
      .json()
      .catch(() => ({ message: "Unknown error" }));
    throw new Error(error.message || "Failed to send message");
  }

  return response.json();
}

/**
 * Stream a chat message and get chunks of the response
 * Returns both content chunks and usage data
 */
export async function* streamChatMessage(options: ChatOptions): AsyncGenerator<{
  content?: string;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}> {
  const params = new URLSearchParams({
    messages: JSON.stringify(options.messages),
  });

  if (options.model) params.append("model", options.model);
  if (options.temperature)
    params.append("temperature", options.temperature.toString());
  if (options.max_tokens)
    params.append("max_tokens", options.max_tokens.toString());

  const response = await fetch(`${API_BASE_URL}/api/chat/stream?${params}`, {
    method: "GET",
    headers: {
      Accept: "text/event-stream",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to stream message");
  }

  const reader = response.body?.getReader();
  const decoder = new TextDecoder();

  if (!reader) {
    throw new Error("No response body");
  }

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split("\n");

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const data = line.slice(6);

          if (data === "[DONE]") {
            return;
          }

          try {
            const parsed = JSON.parse(data);
            if (parsed.content) {
              yield { content: parsed.content };
            } else if (parsed.usage) {
              yield { usage: parsed.usage };
            }
          } catch (e) {
            console.error("Error parsing SSE data:", e);
          }
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

/**
 * Check if the server is healthy
 */
export async function checkHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    return response.ok;
  } catch (error) {
    console.error("Health check failed:", error);
    return false;
  }
}
