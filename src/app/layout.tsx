import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { Gochi_Hand, Italianno, Mrs_Saint_Delafield, Plus_Jakarta_Sans } from 'next/font/google';
import { SITE_META } from '@/data/portfolio';
import './globals.css';
import './sections.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '700', '800'],
  variable: '--next-font-sans',
  display: 'swap',
});

const miama = localFont({
  src: './fonts/Miama-Regular.ttf',
  weight: '400',
  style: 'normal',
  variable: '--next-font-miama',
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

const gochiHand = Gochi_Hand({
  subsets: ['latin'],
  weight: '400',
  variable: '--next-font-hand',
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
      className={`${plusJakartaSans.variable} ${miama.variable} ${mrsSaintDelafield.variable} ${italianno.variable} ${gochiHand.variable}`}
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
