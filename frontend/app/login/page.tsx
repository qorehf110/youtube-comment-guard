'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Logo } from '@/components/Logo'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { api } from '@/lib/api'
import { useAuthStore, useToastStore } from '@/lib/store'

export default function LoginPage() {
  const router = useRouter()
  const { setUser } = useAuthStore()
  const { addToast } = useToastStore()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      const response = await api.login(email, password)
      setUser(response.user)
      addToast('success', '로그인되었습니다.')
      router.push('/dashboard')
    } catch (err: any) {
      setError(err.message || '로그인에 실패했습니다.')
      addToast('error', err.message || '로그인에 실패했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left side - Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full max-w-md"
        >
          {/* Logo */}
          <Link href="/">
            <Logo size="md" className="mb-12" />
          </Link>

          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-display font-bold text-white mb-2">
              다시 오셨군요
            </h1>
            <p className="text-gray-400">
              계정에 로그인하여 채널을 보호하세요.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <Input
              type="email"
              label="이메일"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              leftIcon={
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              }
              required
            />

            <Input
              type="password"
              label="비밀번호"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              leftIcon={
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              }
              required
            />

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 border border-danger/50 bg-danger/10"
              >
                <p className="text-sm text-danger font-mono flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {error}
                </p>
              </motion.div>
            )}

            <Button
              type="submit"
              className="w-full"
              size="lg"
              isLoading={isLoading}
            >
              로그인
            </Button>
          </form>

          {/* Divider */}
          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-steel" />
            </div>
            <div className="relative flex justify-center">
              <span className="px-4 bg-void text-gray-500 text-sm font-mono">
                OR
              </span>
            </div>
          </div>

          {/* Register link */}
          <p className="text-center text-gray-400">
            아직 계정이 없으신가요?{' '}
            <Link href="/register" className="text-cyan hover:underline font-semibold">
              회원가입
            </Link>
          </p>
        </motion.div>
      </div>

      {/* Right side - Decorative */}
      <div className="hidden lg:flex flex-1 relative bg-abyss border-l border-steel/30 items-center justify-center overflow-hidden">
        {/* Grid background */}
        <div className="absolute inset-0 bg-grid-pattern bg-grid opacity-20" />

        {/* Glowing effects */}
        <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-cyan/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 w-48 h-48 bg-neon-green/10 rounded-full blur-3xl" />

        {/* Content */}
        <div className="relative z-10 max-w-md p-12">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            {/* Shield illustration */}
            <div className="relative w-48 h-48 mx-auto mb-8">
              <svg viewBox="0 0 200 200" className="w-full h-full">
                {/* Shield */}
                <path
                  d="M100 10L20 50v60c0 55 42.5 90 80 100 37.5-10 80-45 80-100V50L100 10z"
                  fill="none"
                  stroke="url(#shield-grad)"
                  strokeWidth="2"
                  className="animate-pulse"
                />
                {/* Inner glow */}
                <path
                  d="M100 30L40 60v45c0 44 34 72 60 80 26-8 60-36 60-80V60L100 30z"
                  fill="rgba(0, 245, 255, 0.1)"
                />
                {/* Check mark */}
                <path
                  d="M70 100l20 20 40-40"
                  fill="none"
                  stroke="#00f5ff"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <defs>
                  <linearGradient id="shield-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#00f5ff" />
                    <stop offset="100%" stopColor="#39ff14" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Orbiting particles */}
              {[...Array(3)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-2 h-2 bg-cyan rounded-full"
                  animate={{
                    rotate: 360,
                  }}
                  transition={{
                    duration: 8 + i * 2,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                  style={{
                    top: '50%',
                    left: '50%',
                    transformOrigin: `${-50 - i * 20}px 0`,
                  }}
                />
              ))}
            </div>

            {/* Text */}
            <div className="text-center">
              <h2 className="text-2xl font-display font-bold text-white mb-4">
                AI 보호 시스템
              </h2>
              <p className="text-gray-400 leading-relaxed">
                Claude AI가 실시간으로 댓글을 분석하고
                악성댓글로부터 당신의 채널을 보호합니다.
              </p>
            </div>

            {/* Stats */}
            <div className="mt-8 grid grid-cols-2 gap-4">
              <div className="border border-cyan/20 bg-cyan/5 p-4 text-center">
                <div className="text-2xl font-display font-bold text-cyan">10K+</div>
                <div className="text-xs text-gray-500 font-mono uppercase">보호된 채널</div>
              </div>
              <div className="border border-neon-green/20 bg-neon-green/5 p-4 text-center">
                <div className="text-2xl font-display font-bold text-neon-green">1M+</div>
                <div className="text-xs text-gray-500 font-mono uppercase">차단된 악플</div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
