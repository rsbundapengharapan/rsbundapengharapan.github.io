import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: {
    default: 'RS Bunda Pengharapan Merauke',
    template: '%s | RS Bunda Pengharapan',
  },
  description: 'Rumah Sakit Bunda Pengharapan Merauke — pelayanan kesehatan dengan semangat kasih yang menyembuhkan.',
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png' },
    ],
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="id">
      <body className="font-avenir antialiased text-gray-900 bg-[#E9EEF5]">{children}</body>
    </html>
  )
}
