import './globals.css';
import { ThemeProvider } from '@/context/ThemeContext';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Script from 'next/script';

export const metadata = {
  title: 'Medicine Information Retrieval System',
  description: 'Symptom-based medicine search engine powered by VSM and Boolean retrieval.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col bg-[#F4F6F0] dark:bg-[#07241C] text-[#0C3B2E] dark:text-[#F4F6F0] antialiased selection:bg-[#6D9773] selection:text-white">
        <ThemeProvider>
          <Navbar />
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-8">
            {children}
          </main>
          <Footer />
        </ThemeProvider>

        {/* Stable WebGL Spline Viewer (v1.9.28 prevents WebGPU GPUValidationError) */}
        <Script
          src="https://unpkg.com/@splinetool/viewer@1.9.28/build/spline-viewer.js"
          type="module"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}