import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";
import { chatRoutes } from "./routes/chat";

const PORT = process.env.PORT || 3001;

const app = new Elysia()
  .use(
    cors({
      origin: true, // Allow all origins in development
      credentials: true,
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization", "Accept"],
    }),
  )
  .get("/", () => ({
    message: "AItalk API Server",
    status: "running",
    timestamp: new Date().toISOString(),
  }))
  .get("/health", () => ({
    status: "healthy",
    uptime: process.uptime(),
  }))
  .use(chatRoutes)
  .onError(({ code, error, set }) => {
    const message =
      typeof error === "object" &&
      error !== null &&
      "message" in error &&
      typeof (error as { message: unknown }).message === "string"
        ? (error as { message: string }).message
        : String(error);
    console.error(`[${code}] ${message}`);

    if (code === "VALIDATION") {
      set.status = 400;
      return {
        error: "Validation Error",
        message,
      };
    }

    if (code === "NOT_FOUND") {
      set.status = 404;
      return {
        error: "Not Found",
        message: "The requested resource was not found",
      };
    }

    set.status = 500;
    return {
      error: "Internal Server Error",
      message,
    };
  })
  .listen(PORT);

console.log(`
AItalk Server is running!
Server: http://${app.server?.hostname}:${app.server?.port}
Health: http://${app.server?.hostname}:${app.server?.port}/health
Chat API: http://${app.server?.hostname}:${app.server?.port}/api/chat
`);
