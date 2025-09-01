import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'BioHUD - Cyberpunk Dashboard',
  description: 'Biopunk/Cyberpunk HUD with metaball visualization',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-bio-dark min-h-screen`}>
        <div className="crt">
          {children}
        </div>
      </body>
    </html>
  )
}