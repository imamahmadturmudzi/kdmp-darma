import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'KDKMP Darma - Portal Anggota & RAT',
  description: 'Portal resmi anggota, simpanan, SHU, dan RAT KDKMP Darma.',
  applicationName: 'KDKMP Darma',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'KDKMP Darma',
  },
  icons: {
    icon: '/icon-192.png',
    apple: '/icon-192.png',
  },
}

export const viewport: Viewport = {
  themeColor: '#b91c1c',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="id">
      <body className="antialiased bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  )
}