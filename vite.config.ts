import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import type { Plugin } from 'vite';
import type { IncomingMessage, ServerResponse } from 'node:http';

function privateKnowledgeBoundary(): Plugin {
  const guard = (
    request: IncomingMessage,
    response: ServerResponse,
    next: () => void,
  ) => {
    let pathname: string;
    try {
      pathname = decodeURIComponent(
        new URL(request.url ?? '/', 'http://localhost').pathname,
      );
    } catch {
      response.statusCode = 400;
      response.end('Invalid path');
      return;
    }
    const segments = pathname.replaceAll('\\', '/').toLowerCase().split('/');
    if (segments.includes('knowledge') || segments.includes('.local')) {
      response.statusCode = 403;
      response.setHeader('Content-Type', 'text/plain; charset=utf-8');
      response.setHeader('Cache-Control', 'no-store');
      response.end('Private knowledge files are not served.');
      return;
    }
    next();
  };
  return {
    name: 'private-knowledge-boundary',
    configureServer(server) {
      server.middlewares.use(guard);
    },
    configurePreviewServer(server) {
      server.middlewares.use(guard);
    },
  };
}

export default defineConfig({
  plugins: [privateKnowledgeBoundary(), react(), tailwindcss()],
  server: {
    fs: {
      deny: [
        '.env',
        '.env.*',
        '*.{crt,pem}',
        '**/.git/**',
        '**/knowledge/**',
        '**/.local/**',
      ],
    },
    watch: {
      ignored: ['**/.local/**', '**/test-results/**', '**/docs/screenshots/**'],
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './tests/setup.ts',
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
  },
});
