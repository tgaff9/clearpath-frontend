import type { Metadata } from 'next'
import { Providers } from '@/lib/providers'
import './globals.css'

export const metadata: Metadata = {
  title: {
    default: 'ClearPath — Prior Authorization Platform',
    template: '%s | ClearPath',
  },
  description: 'Automate prior authorization for IBD biologics. Faster approvals, fewer denials.',
  icons: { icon: '/favicon.ico' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
