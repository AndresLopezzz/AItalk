# AItalk

Un chat de IA moderno construido con React, TypeScript, Bun, Elysia y la API de Groq.

## Características

- Chat en tiempo real con IA (Groq API)
- Streaming de respuestas palabra por palabra
- Interfaz moderna con Tailwind CSS
- Backend seguro con Elysia
- TypeScript para type safety
- Arquitectura limpia y escalable

## Requisitos Previos

- [Bun](https://bun.sh) instalado (v1.0+)
- Una API key de [Groq](https://console.groq.com)

## Instalación

1. **Clona el repositorio** (o ya estás en él)

```bash
cd AItalk
```

2. **Instala las dependencias**

```bash
bun install
```

3. **Configura las variables de entorno**

Edita el archivo `.env` y añade tu API key de Groq:

```env
GROQ_API_KEY=tu_api_key_aqui
PORT=3001
```

> **Obtén tu API key**: Ve a https://console.groq.com y crea una cuenta gratuita.

## Uso

### Opción 1: Ejecutar todo (Frontend + Backend)

```bash
bun run dev:all
```

Esto iniciará:
- Frontend en: http://localhost:5173
- Backend en: http://localhost:3001

### Opción 2: Ejecutar por separado

**Terminal 1 - Backend:**
```bash
bun run dev:server
```

**Terminal 2 - Frontend:**
```bash
bun run dev
```

## Estructura del Proyecto

```
AItalk/
├── src/                      # Frontend React
│   ├── components/           # Componentes de UI
│   │   ├── Chat.tsx         # Componente principal del chat
│   │   ├── Message.tsx      # Componente de mensaje individual
│   │   ├── MessageInput.tsx # Input para enviar mensajes
│   │   └── TypingIndicator.tsx
│   ├── hooks/               # Custom hooks
│   │   └── useChat.ts       # Hook para manejar el estado del chat
│   ├── services/            # Servicios de API
│   │   └── api.ts           # Cliente para comunicarse con el backend
│   ├── types/               # Tipos TypeScript
│   │   └── chat.ts
│   └── App.tsx
│
├── server/                   # Backend Elysia
│   ├── index.ts             # Servidor principal
│   ├── routes/
│   │   └── chat.ts          # Rutas del chat
│   └── services/
│       └── groq.ts          # Servicio de Groq API
│
├── .env                      # Variables de entorno
└── package.json
```

## Configuración

### Modelos Disponibles

Puedes cambiar el modelo de IA en `src/components/Chat.tsx`:

```typescript
const { messages, isLoading, error, sendMessage } = useChat({
  model: 'llama-3.3-70b-versatile', // o 'llama-3.1-8b-instant', 'openai/gpt-oss-120b'
  temperature: 0.7,
  max_tokens: 1024,
  stream: true,
});
```

### Deshabilitar Streaming

Si prefieres respuestas completas en lugar de streaming:

```typescript
const { messages, isLoading, error, sendMessage } = useChat({
  stream: false, // Cambia a false
});
```

## Personalización

### Cambiar el System Prompt

Edita el prompt del sistema en `src/components/Chat.tsx`:

```typescript
const { messages, isLoading, error, sendMessage } = useChat({
  systemPrompt: 'Tu prompt personalizado aquí',
});
```

### Estilos

Los estilos usan Tailwind CSS. Puedes personalizarlos editando las clases en los componentes o añadiendo estilos globales en `src/index.css`.

## API Endpoints

### Backend (Elysia)

- `GET /` - Info del servidor
- `GET /health` - Health check
- `POST /api/chat` - Enviar mensaje (respuesta completa)
- `GET /api/chat/stream` - Streaming de respuestas

## Troubleshooting

### El servidor no inicia

- Verifica que tu API key de Groq esté correctamente configurada en `.env`
- Asegúrate de que el puerto 3001 esté disponible

### Errores de CORS

- El backend está configurado para aceptar peticiones de `http://localhost:5173`
- Si cambias el puerto del frontend, actualiza `server/index.ts`

### Streaming no funciona

- Verifica que tu navegador soporte Server-Sent Events (SSE)
- Revisa la consola del navegador para errores

## Build para Producción

```bash
# Frontend
bun run build

# Backend (ya usa Bun directamente)
bun run server/index.ts
```

## Contribuir

Las contribuciones son bienvenidas! Siéntete libre de abrir issues o pull requests.

## CI/CD

Este repositorio incluye un flujo básico de CI/CD con GitHub Actions que ejecuta lint y build en pull requests y pushes, y despliega el frontend a GitHub Pages al hacer push a la rama `main`. Puedes personalizar el flujo en `.github/workflows/ci.yml`.

## Licencia

MIT

## Agradecimientos

- [Groq](https://groq.com) por la increíble API
- [Elysia](https://elysiajs.com) por el framework web
- [Bun](https://bun.sh) por el runtime
- [React](https://react.dev) y [Tailwind CSS](https://tailwindcss.com)

---

Hecho con Bun + Elysia + React + Groq.