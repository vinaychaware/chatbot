import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Waste Management API',
  description: 'API for smart waste management training chatbot',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}