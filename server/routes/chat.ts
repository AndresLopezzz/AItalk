import { Elysia, t } from "elysia";
import { createChatCompletion, streamChatCompletion } from "../services/groq";

export const chatRoutes = new Elysia({ prefix: "/api" })
  .post(
    "/chat",
    async ({ body }) => {
      const { messages, model, temperature, max_tokens } = body;

      try {
        const completion = await createChatCompletion({
          messages,
          model,
          temperature,
          max_tokens,
          stream: false,
        });

        const assistantMessage = completion.choices[0]?.message;

        return {
          message: {
            id: crypto.randomUUID(),
            role: assistantMessage.role,
            content: assistantMessage.content,
            timestamp: new Date(),
          },
          model: completion.model,
          usage: completion.usage,
        };
      } catch (error) {
        console.error("Error in /chat endpoint:", error);
        throw new Error("Failed to get response from AI");
      }
    },
    {
      body: t.Object({
        messages: t.Array(
          t.Object({
            role: t.Union([
              t.Literal("system"),
              t.Literal("user"),
              t.Literal("assistant"),
            ]),
            content: t.String(),
          }),
        ),
        model: t.Optional(t.String()),
        temperature: t.Optional(t.Number()),
        max_tokens: t.Optional(t.Number()),
      }),
    },
  )
  .get("/chat/stream", async ({ query, set }) => {
    const messages = JSON.parse(query.messages || "[]");
    const model = query.model;
    const temperature = query.temperature
      ? parseFloat(query.temperature)
      : undefined;
    const max_tokens = query.max_tokens
      ? parseInt(query.max_tokens)
      : undefined;

    set.headers["Content-Type"] = "text/event-stream";
    set.headers["Cache-Control"] = "no-cache";
    set.headers["Connection"] = "keep-alive";
    set.headers["Access-Control-Allow-Origin"] = "*";
    set.headers["Access-Control-Allow-Methods"] = "GET, OPTIONS";
    set.headers["Access-Control-Allow-Headers"] = "Content-Type";

    const stream = new ReadableStream({
      async start(controller) {
        try {
          let fullContent = "";
          for await (const chunk of streamChatCompletion({
            messages,
            model,
            temperature,
            max_tokens,
          })) {
            fullContent += chunk;
            const data = `data: ${JSON.stringify({ content: chunk })}\n\n`;
            controller.enqueue(new TextEncoder().encode(data));
          }

          // Estimate tokens (rough approximation: ~4 characters per token)
          const estimatedPromptTokens = JSON.stringify(messages).length / 4;
          const estimatedCompletionTokens = fullContent.length / 4;
          const estimatedTotalTokens = Math.ceil(
            estimatedPromptTokens + estimatedCompletionTokens,
          );

          // Send usage data before DONE
          const usageData = `data: ${JSON.stringify({
            usage: {
              prompt_tokens: Math.ceil(estimatedPromptTokens),
              completion_tokens: Math.ceil(estimatedCompletionTokens),
              total_tokens: estimatedTotalTokens,
            },
          })}\n\n`;
          controller.enqueue(new TextEncoder().encode(usageData));

          controller.enqueue(new TextEncoder().encode("data: [DONE]\n\n"));
          controller.close();
        } catch (error) {
          console.error("Error in stream:", error);
          controller.error(error);
        }
      },
    });

    return new Response(stream);
  });
