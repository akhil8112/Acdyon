import './globals.css';
import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { Nav } from '@/components/nav';
import { Konami } from '@/components/konami';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' });

export const metadata: Metadata = {
  title: 'Phantom Jobs — Stealth Job Ingestion',
  description: 'A resilient job aggregation pipeline pulling listings from public APIs.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="bg-zinc-950 text-zinc-100 font-sans antialiased min-h-screen flex flex-col">
        <Nav />
        <main className="flex-grow pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
        <footer className="border-t border-zinc-900 py-8 text-center text-zinc-500 text-sm">
          <p>© {new Date().getFullYear()} Phantom Jobs. Stealth mode ingestion.</p>
        </footer>
        <Konami />
      </body>
    </html>
  );
}
