import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export interface GroqMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ChatCompletionOptions {
  messages: GroqMessage[];
  model?: string;
  temperature?: number;
  max_tokens?: number;
  stream?: boolean;
}

export async function createChatCompletion(options: ChatCompletionOptions) {
  const {
    messages,
    model = "llama-3.3-70b-versatile",
    temperature = 0.7,
    max_tokens = 1024,
    stream = false,
  } = options;

  try {
    const completion = await groq.chat.completions.create({
      messages,
      model,
      temperature,
      max_tokens,
      stream,
    });

    return completion;
  } catch (error) {
    console.error("Error calling Groq API:", error);
    throw error;
  }
}

export async function* streamChatCompletion(options: ChatCompletionOptions) {
  const {
    messages,
    model = "llama-3.3-70b-versatile",
    temperature = 0.7,
    max_tokens = 1024,
  } = options;

  try {
    const stream = await groq.chat.completions.create({
      messages,
      model,
      temperature,
      max_tokens,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        yield content;
      }
    }
  } catch (error) {
    console.error("Error streaming from Groq API:", error);
    throw error;
  }
}
