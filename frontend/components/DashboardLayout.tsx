'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { clsx } from 'clsx'
import { Logo } from './Logo'
import { Button } from './ui/Button'
import { ToastContainer } from './ui/Toast'
import { api } from '@/lib/api'
import { useAuthStore, useToastStore } from '@/lib/store'

interface NavItem {
  href: string
  label: string
  icon: React.ReactNode
  badge?: number
}

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { user, setUser, logout, isLoading } = useAuthStore()
  const { addToast } = useToastStore()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token')
      if (!token) {
        router.push('/login')
        return
      }

      try {
        const userData = await api.getMe()
        setUser(userData)
      } catch (error) {
        logout()
        router.push('/login')
      }
    }

    checkAuth()
  }, [])

  const handleLogout = () => {
    api.logout()
    logout()
    addToast('info', '로그아웃되었습니다.')
    router.push('/')
  }

  const navItems: NavItem[] = [
    {
      href: '/dashboard',
      label: '대시보드',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
        </svg>
      ),
    },
    {
      href: '/dashboard/videos',
      label: '영상 관리',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      href: '/dashboard/comments',
      label: '보류 댓글',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
        </svg>
      ),
      badge: 0,
    },
    {
      href: '/dashboard/settings',
      label: '설정',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
  ]

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-void">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-cyan/30 border-t-cyan rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400 font-mono">INITIALIZING...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-void">
      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={clsx(
          'fixed top-0 left-0 z-50 h-full w-64 bg-abyss border-r border-steel/30',
          'transform transition-transform duration-300 lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Logo */}
        <div className="p-6 border-b border-steel/30">
          <Logo size="sm" />
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href ||
              (item.href !== '/dashboard' && pathname.startsWith(item.href))

            return (
              <Link key={item.href} href={item.href}>
                <div
                  className={clsx(
                    'flex items-center gap-3 px-4 py-3 transition-all duration-200',
                    'relative group',
                    isActive
                      ? 'bg-cyan/10 text-cyan border-l-2 border-cyan'
                      : 'text-gray-400 hover:text-white hover:bg-steel/30 border-l-2 border-transparent'
                  )}
                >
                  {item.icon}
                  <span className="font-medium">{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="ml-auto px-2 py-0.5 text-xs font-mono bg-held text-white rounded-full">
                      {item.badge}
                    </span>
                  )}

                  {/* Hover glow effect */}
                  {isActive && (
                    <div className="absolute inset-0 bg-cyan/5 blur-xl -z-10" />
                  )}
                </div>
              </Link>
            )
          })}
        </nav>

        {/* User section */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-steel/30">
          {/* Credits display */}
          <div className="mb-4 p-3 border border-steel/50 bg-void/50">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-gray-500 font-mono uppercase">크레딧</span>
              <span className="text-cyan font-mono font-bold">
                {user.credits.toLocaleString()}
              </span>
            </div>
            <div className="h-1 bg-steel/50 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan to-neon-green transition-all"
                style={{ width: `${Math.min((user.credits / 10000) * 100, 100)}%` }}
              />
            </div>
          </div>

          {/* YouTube connection status */}
          <div className="flex items-center gap-2 mb-4 text-sm">
            <div
              className={clsx(
                'w-2 h-2 rounded-full',
                user.youtube_connected ? 'bg-success animate-pulse' : 'bg-gray-600'
              )}
            />
            <span className="text-gray-400">
              {user.youtube_connected ? 'YouTube 연결됨' : 'YouTube 미연결'}
            </span>
          </div>

          {/* Logout button */}
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start"
            onClick={handleLogout}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            로그아웃
          </Button>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:ml-64">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-void/80 backdrop-blur-md border-b border-steel/30">
          <div className="flex items-center justify-between px-6 py-4">
            {/* Mobile menu button */}
            <button
              className="lg:hidden p-2 text-gray-400 hover:text-white"
              onClick={() => setSidebarOpen(true)}
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            {/* Page title - could be dynamic */}
            <div className="hidden lg:block">
              <h1 className="text-lg font-display font-semibold text-white">
                {pathname === '/dashboard' && '대시보드'}
                {pathname === '/dashboard/videos' && '영상 관리'}
                {pathname.startsWith('/dashboard/videos/') && pathname !== '/dashboard/videos' && '영상 상세'}
                {pathname === '/dashboard/comments' && '보류 댓글'}
                {pathname === '/dashboard/settings' && '설정'}
              </h1>
            </div>

            {/* Right side actions */}
            <div className="flex items-center gap-4">
              {/* User email */}
              <span className="text-sm text-gray-400 font-mono hidden sm:block">
                {user.email}
              </span>

              {/* YouTube connect button if not connected */}
              {!user.youtube_connected && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={async () => {
                    try {
                      const { auth_url } = await api.getYouTubeAuthUrl()
                      window.location.href = auth_url
                    } catch (error: any) {
                      addToast('error', 'YouTube 연동에 실패했습니다.')
                    }
                  }}
                >
                  YouTube 연결
                </Button>
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-6">
          {children}
        </main>
      </div>

      {/* Toast notifications */}
      <ToastContainer />
    </div>
  )
}
