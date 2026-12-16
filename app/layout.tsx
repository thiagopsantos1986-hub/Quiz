import type { Metadata, Viewport } from 'next';
import { connection } from 'next/server';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  title: 'Quiz Claude Code — Verdadeiro ou Falso',
  description: 'Quiz Verdadeiro ou Falso sobre o Claude Code, com três níveis de dificuldade.',
  icons: { icon: '/icon.svg' },
};

export const viewport: Viewport = { colorScheme: 'light dark' };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // O nonce da CSP muda a cada requisição, então nenhuma página pode ser pré-renderizada.
  await connection();
  return (
    <html lang="pt-BR">
      <body>
        <a className="skip" href="#app">
          Ir para o conteúdo
        </a>
        <main id="app" tabIndex={-1}>
          {children}
          <noscript>
            <p>Este quiz precisa de JavaScript habilitado.</p>
          </noscript>
        </main>
        <p id="announcer" className="sr-only" aria-live="polite" aria-atomic="true" />
      </body>
    </html>
  );
}
