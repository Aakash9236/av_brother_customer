import type { Metadata } from 'next';
import './globals.css';
import { Providers } from '@/components/Providers';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CartDrawer } from '@/components/CartDrawer';
import { ScrollProgressBar } from '@/components/ScrollProgressBar';
import { ErrorBoundary, SplashScreen } from '@/components/av-ui';

export const metadata: Metadata = {
  title: 'VastraVita — Modern Indian Luxury Apparel | Heritage Since 2011',
  description:
    'VastraVita brings modern architectural silhouettes backed by our parent garment house in the Indian market since 2011.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="flex min-h-screen flex-col font-sans" suppressHydrationWarning>
        <Providers>
          <SplashScreen
            storageKey="vastravita_storefront_splash_seen"
            subtitle="CRAFTED IN INDIA · HERITAGE SINCE 2011"
            durationMs={850}
          />
          <ScrollProgressBar />
          <Header />
          <main className="flex-1">
            <ErrorBoundary fallbackTitle="Unable to render this section">
              {children}
            </ErrorBoundary>
          </main>
          <Footer />
          <CartDrawer />
        </Providers>
      </body>
    </html>
  );
}
