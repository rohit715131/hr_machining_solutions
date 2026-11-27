import './globals.css';
import Toaster from '@/components/Toaster';

export const viewport = {
  themeColor: '#0e0f11',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN">
      <body className="min-h-screen bg-white font-sans text-zinc-900">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
