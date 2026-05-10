import type { Metadata } from 'next';
import { Poppins } from 'next/font/google';
import './globals.css';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-poppins',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Pathour — Authentic Small Group Trips in Indonesia',
  description:
    'Join meaningful small group trips across Indonesia. From Bali to Raja Ampat, explore together safely, meaningfully, and with lasting connections.',
  keywords: 'Indonesia tour, group travel, Bali, Raja Ampat, Komodo, Yogyakarta, Pathour',
  openGraph: {
    title: 'Pathour — Authentic Small Group Trips in Indonesia',
    description: 'Explore Indonesia with like-minded travelers.',
    type: 'website',
    siteName: 'Pathour',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={poppins.variable}>
      <body className="font-poppins antialiased bg-white text-gray-800">{children}</body>
    </html>
  );
}
