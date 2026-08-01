import type { Metadata } from 'next';
import { DM_Sans, Instrument_Serif } from 'next/font/google';
import './globals.css';

const dm = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm',
});

const instrument = Instrument_Serif({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-instrument',
});

export const metadata: Metadata = {
  title: 'SO GOOD Admin',
  description: 'SO GOOD Beauty operations dashboard',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${dm.variable} ${instrument.variable} antialiased`}>{children}</body>
    </html>
  );
}
