import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'AI Metadata Pro - Generate Stock Photo Metadata',
  description: 'Professional AI-powered metadata generator for stock photography. Generate titles, keywords, and descriptions for Shutterstock, Adobe Stock, and more.',
  keywords: ['metadata generator', 'stock photos', 'AI metadata', 'image keywords', 'Shutterstock', 'Adobe Stock'],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans custom-scrollbar antialiased`}>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
