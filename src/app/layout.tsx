import type { Metadata } from 'next';
import './globals.css';
import { AppProvider } from '@/lib/store';

export const metadata: Metadata = {
  title: 'Earnest Insurance — AI-Powered Brokerage Portal',
  description: 'Enterprise insurance brokerage platform with AI document extraction, CRM automation, and real-time messaging.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{const t=localStorage.getItem('theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme:dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}`,
          }}
        />
      </head>
      <body className="bg-neutral-50 text-neutral-900 dark:bg-slate-950 dark:text-neutral-100 antialiased">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}