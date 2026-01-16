'use client'

import { Logo } from '@/components/Logo'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import Link from 'next/link'
import { motion } from 'framer-motion'

export default function LandingPage() {
  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Animated background particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-cyan/30 rounded-full"
            initial={{
              x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1000),
              y: Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 800),
            }}
            animate={{
              y: [null, -100],
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: Math.random() * 10 + 10,
              repeat: Infinity,
              delay: Math.random() * 5,
            }}
          />
        ))}
      </div>

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-void/80 backdrop-blur-md border-b border-steel/30">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Logo size="sm" />
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost" size="sm">로그인</Button>
            </Link>
            <Link href="/register">
              <Button variant="primary" size="sm">시작하기</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-20 px-6">
        {/* Glowing orb background */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan/5 rounded-full blur-3xl" />
        <div className="absolute top-1/3 left-1/4 w-[300px] h-[300px] bg-neon-green/5 rounded-full blur-3xl animate-float" />

        <div className="relative z-10 max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 border border-cyan/30 bg-cyan/5 mb-8">
              <span className="w-2 h-2 bg-cyan rounded-full animate-pulse" />
              <span className="text-sm font-mono text-cyan uppercase tracking-wider">
                AI-Powered Protection
              </span>
            </div>

            {/* Main heading */}
            <h1 className="text-5xl md:text-7xl font-display font-bold leading-tight mb-6">
              <span className="text-white">악성댓글로부터</span>
              <br />
              <span className="gradient-text glitch-text" data-text="완벽한 보호">
                완벽한 보호
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
              AI가 당신의 유튜브 채널을 24시간 모니터링합니다.
              <br />
              <span className="text-cyan">욕설, 스팸, 악플</span>을 자동으로 감지하고 처리하세요.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register">
                <Button size="lg" className="group min-w-[180px]">
                  <span className="flex items-center gap-2">
                    무료로 시작하기
                    <svg
                      className="w-5 h-5 group-hover:translate-x-1 transition-transform"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </span>
                </Button>
              </Link>
              <Button variant="secondary" size="lg" className="group min-w-[180px]">
                <span className="flex items-center gap-2">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  데모 보기
                </span>
              </Button>
            </div>

            {/* Stats */}
            <div className="mt-16 grid grid-cols-3 gap-8 max-w-lg mx-auto">
              {[
                { value: '99.2%', label: '정확도' },
                { value: '< 1초', label: '분석 속도' },
                { value: '24/7', label: '모니터링' },
              ].map((stat, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + i * 0.1 }}
                  className="text-center"
                >
                  <div className="text-3xl font-display font-bold text-cyan stat-number">
                    {stat.value}
                  </div>
                  <div className="text-sm text-gray-500 font-mono uppercase tracking-wider">
                    {stat.label}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-10 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div className="w-6 h-10 border-2 border-cyan/30 rounded-full flex justify-center">
            <div className="w-1 h-3 bg-cyan rounded-full mt-2 animate-pulse" />
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="relative py-32 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-display font-bold text-white mb-4">
              <span className="text-cyan">//</span> 핵심 기능
            </h2>
            <p className="text-gray-400 font-mono">CORE_FEATURES.execute()</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: (
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                ),
                title: '맞춤형 AI 분석',
                description: '영상별로 악성댓글 기준을 자연어로 정의하세요. AI가 맥락을 이해하고 정확하게 판단합니다.',
                color: 'cyan',
              },
              {
                icon: (
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                ),
                title: '3단계 보호 시스템',
                description: '즉시 삭제 · 검토 보류 · 안전 유지. 오탐을 최소화하고 중요한 댓글은 직접 결정하세요.',
                color: 'green',
              },
              {
                icon: (
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                ),
                title: '실시간 대응',
                description: '새 댓글이 달리면 즉시 분석을 시작합니다. 악성댓글이 확산되기 전에 차단하세요.',
                color: 'orange',
              },
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
              >
                <Card className="p-8 h-full" hover>
                  <div
                    className={`
                      w-14 h-14 flex items-center justify-center mb-6
                      border bg-gradient-to-br from-transparent to-transparent
                      ${feature.color === 'cyan' ? 'border-cyan/50 text-cyan' : ''}
                      ${feature.color === 'green' ? 'border-neon-green/50 text-neon-green' : ''}
                      ${feature.color === 'orange' ? 'border-neon-orange/50 text-neon-orange' : ''}
                    `}
                  >
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-display font-bold text-white mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-gray-400 leading-relaxed">
                    {feature.description}
                  </p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works Section */}
      <section className="relative py-32 px-6 border-t border-steel/30">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-display font-bold text-white mb-4">
              <span className="text-cyan">//</span> 작동 방식
            </h2>
            <p className="text-gray-400 font-mono">WORKFLOW.initialize()</p>
          </motion.div>

          <div className="space-y-0">
            {[
              {
                step: '01',
                title: 'YouTube 채널 연결',
                description: 'OAuth로 안전하게 유튜브 계정을 연결하세요. 1분이면 충분합니다.',
              },
              {
                step: '02',
                title: '악성댓글 기준 설정',
                description: '"욕설과 스팸 댓글을 삭제해주세요" - 자연어로 원하는 기준을 입력하면 됩니다.',
              },
              {
                step: '03',
                title: 'AI 자동 분석',
                description: 'Claude AI가 댓글을 분석하고 0-100점으로 위험도를 평가합니다.',
              },
              {
                step: '04',
                title: '스마트 처리',
                description: '위험한 댓글은 자동 삭제, 애매한 건 보류하여 당신이 최종 결정합니다.',
              },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="relative flex items-center gap-8 py-8"
              >
                {/* Connecting line */}
                {i < 3 && (
                  <div className="absolute left-[39px] top-24 w-px h-16 bg-gradient-to-b from-cyan/50 to-transparent" />
                )}

                {/* Step number */}
                <div className="flex-shrink-0 w-20 h-20 flex items-center justify-center border-2 border-cyan/30 bg-abyss">
                  <span className="text-2xl font-display font-bold text-cyan">
                    {item.step}
                  </span>
                </div>

                {/* Content */}
                <div className="flex-1">
                  <h3 className="text-xl font-display font-bold text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-gray-400">{item.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-32 px-6">
        <div className="max-w-4xl mx-auto">
          <Card variant="glow" className="p-12 text-center relative overflow-hidden">
            {/* Background effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-cyan/10 via-transparent to-neon-green/10" />

            <div className="relative z-10">
              <Logo size="lg" className="justify-center mb-8" />

              <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">
                지금 바로 채널을 보호하세요
              </h2>
              <p className="text-gray-400 mb-8 max-w-lg mx-auto">
                1,000 크레딧 무료 제공 · 신용카드 불필요 · 1분 내 시작
              </p>

              <Link href="/register">
                <Button size="lg" className="neon-border">
                  무료로 시작하기
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-steel/30 py-12 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <Logo size="sm" />

          <div className="flex items-center gap-8 text-sm text-gray-500 font-mono">
            <a href="#" className="hover:text-cyan transition-colors">이용약관</a>
            <a href="#" className="hover:text-cyan transition-colors">개인정보처리방침</a>
            <a href="#" className="hover:text-cyan transition-colors">문의하기</a>
          </div>

          <p className="text-sm text-gray-600 font-mono">
            © 2025 CommentGuard. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}
