'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Logo } from '@/components/Logo'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { api } from '@/lib/api'
import { useToastStore } from '@/lib/store'

export default function RegisterPage() {
  const router = useRouter()
  const { addToast } = useToastStore()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validate = () => {
    const newErrors: Record<string, string> = {}

    if (!email) {
      newErrors.email = '이메일을 입력해주세요.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = '올바른 이메일 형식이 아닙니다.'
    }

    if (!password) {
      newErrors.password = '비밀번호를 입력해주세요.'
    } else if (password.length < 8) {
      newErrors.password = '비밀번호는 8자 이상이어야 합니다.'
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = '비밀번호가 일치하지 않습니다.'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validate()) return

    setIsLoading(true)

    try {
      await api.register(email, password)
      addToast('success', '회원가입이 완료되었습니다. 로그인해주세요.')
      router.push('/login')
    } catch (err: any) {
      if (err.message.includes('already registered')) {
        setErrors({ email: '이미 등록된 이메일입니다.' })
      } else {
        addToast('error', err.message || '회원가입에 실패했습니다.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left side - Decorative */}
      <div className="hidden lg:flex flex-1 relative bg-abyss border-r border-steel/30 items-center justify-center overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0 bg-grid-pattern bg-grid opacity-20" />

        {/* Glowing effects */}
        <div className="absolute top-1/3 left-1/4 w-72 h-72 bg-neon-pink/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-1/3 right-1/4 w-56 h-56 bg-cyan/10 rounded-full blur-3xl" />

        {/* Content */}
        <div className="relative z-10 max-w-lg p-12">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            {/* Benefit cards */}
            <div className="space-y-4">
              {[
                {
                  icon: '🎁',
                  title: '1,000 무료 크레딧',
                  desc: '가입 즉시 지급되는 분석 크레딧',
                },
                {
                  icon: '⚡',
                  title: '즉시 시작',
                  desc: 'YouTube 연동 후 바로 보호 시작',
                },
                {
                  icon: '🔒',
                  title: '안전한 연동',
                  desc: 'OAuth 2.0 기반 보안 인증',
                },
                {
                  icon: '💬',
                  title: '무제한 영상',
                  desc: '채널의 모든 영상 관리 가능',
                },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  className="flex items-center gap-4 p-4 border border-steel/50 bg-abyss/50 backdrop-blur"
                >
                  <span className="text-2xl">{item.icon}</span>
                  <div>
                    <h3 className="font-display font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="text-sm text-gray-500">{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Testimonial */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="mt-8 p-6 border border-cyan/20 bg-cyan/5"
            >
              <p className="text-gray-300 italic mb-4">
                "CommentGuard 덕분에 악성댓글 스트레스에서 해방됐어요.
                이제 콘텐츠 제작에만 집중할 수 있습니다."
              </p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-cyan to-neon-green rounded-full" />
                <div>
                  <p className="font-semibold text-white">크리에이터 A</p>
                  <p className="text-xs text-gray-500 font-mono">구독자 50만</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, x: 30 }}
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
              계정 만들기
            </h1>
            <p className="text-gray-400">
              무료로 시작하고 채널을 보호하세요.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <Input
              type="email"
              label="이메일"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setErrors((prev) => ({ ...prev, email: '' }))
              }}
              error={errors.email}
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
              placeholder="8자 이상"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                setErrors((prev) => ({ ...prev, password: '' }))
              }}
              error={errors.password}
              leftIcon={
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              }
              required
            />

            <Input
              type="password"
              label="비밀번호 확인"
              placeholder="비밀번호를 다시 입력"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value)
                setErrors((prev) => ({ ...prev, confirmPassword: '' }))
              }}
              error={errors.confirmPassword}
              leftIcon={
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              }
              required
            />

            {/* Password strength indicator */}
            {password && (
              <div className="space-y-2">
                <div className="flex gap-1">
                  {[...Array(4)].map((_, i) => (
                    <div
                      key={i}
                      className={`h-1 flex-1 transition-colors ${
                        password.length >= (i + 1) * 3
                          ? password.length >= 12
                            ? 'bg-success'
                            : password.length >= 8
                            ? 'bg-warning'
                            : 'bg-danger'
                          : 'bg-steel'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-xs text-gray-500 font-mono">
                  {password.length < 8
                    ? '비밀번호가 너무 짧습니다'
                    : password.length < 12
                    ? '적절한 강도'
                    : '강력한 비밀번호'}
                </p>
              </div>
            )}

            {/* Terms */}
            <p className="text-xs text-gray-500">
              가입 시{' '}
              <a href="#" className="text-cyan hover:underline">
                이용약관
              </a>
              과{' '}
              <a href="#" className="text-cyan hover:underline">
                개인정보처리방침
              </a>
              에 동의합니다.
            </p>

            <Button
              type="submit"
              className="w-full"
              size="lg"
              isLoading={isLoading}
            >
              무료로 시작하기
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

          {/* Login link */}
          <p className="text-center text-gray-400">
            이미 계정이 있으신가요?{' '}
            <Link href="/login" className="text-cyan hover:underline font-semibold">
              로그인
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  )
}
