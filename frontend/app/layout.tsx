import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'CommentGuard - AI 악성댓글 방패',
  description: 'AI 기반 유튜브 악성댓글 자동 관리 서비스. 크리에이터를 위한 스마트한 댓글 보호막.',
  keywords: ['유튜브', '악성댓글', 'AI', '댓글관리', '크리에이터'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <body className="antialiased">
        {/* Global background effects */}
        <div className="fixed inset-0 bg-void -z-50" />
        <div className="fixed inset-0 bg-grid-pattern bg-grid opacity-30 -z-40" />
        <div className="fixed inset-0 bg-glow-cyan -z-30 pointer-events-none" />

        {children}
      </body>
    </html>
  )
}
