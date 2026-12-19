import type { Metadata } from 'next';
import { Italianno, Mrs_Saint_Delafield, Plus_Jakarta_Sans } from 'next/font/google';
import { SITE_META } from '@/data/portfolio';
import './globals.css';
import './sections.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '700', '800'],
  variable: '--next-font-sans',
  display: 'swap',
});

const mrsSaintDelafield = Mrs_Saint_Delafield({
  subsets: ['latin'],
  weight: '400',
  variable: '--next-font-delafield',
  display: 'swap',
});

const italianno = Italianno({
  subsets: ['latin'],
  weight: '400',
  variable: '--next-font-italianno',
  display: 'swap',
});

export const metadata: Metadata = {
  title: SITE_META.title,
  description: SITE_META.description,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${mrsSaintDelafield.variable} ${italianno.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.classList.add('js')`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
