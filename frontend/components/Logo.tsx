'use client'

import { clsx } from 'clsx'

interface LogoProps {
  size?: 'sm' | 'md' | 'lg'
  showText?: boolean
  className?: string
}

export function Logo({ size = 'md', showText = true, className }: LogoProps) {
  const sizes = {
    sm: { icon: 'w-8 h-8', text: 'text-lg' },
    md: { icon: 'w-10 h-10', text: 'text-xl' },
    lg: { icon: 'w-14 h-14', text: 'text-3xl' },
  }

  return (
    <div className={clsx('flex items-center gap-3', className)}>
      {/* Shield Icon */}
      <div className={clsx('relative', sizes[size].icon)}>
        {/* Outer glow */}
        <div className="absolute inset-0 bg-cyan/20 blur-lg animate-pulse-glow" />

        {/* Shield SVG */}
        <svg
          viewBox="0 0 40 40"
          fill="none"
          className="relative w-full h-full"
        >
          {/* Shield outline */}
          <path
            d="M20 2L4 10v10c0 11 8.5 18 16 20 7.5-2 16-9 16-20V10L20 2z"
            stroke="url(#shield-gradient)"
            strokeWidth="2"
            fill="rgba(0, 245, 255, 0.1)"
          />

          {/* Inner circuit pattern */}
          <path
            d="M20 8v24M12 14h16M12 20h16M12 26h16"
            stroke="rgba(0, 245, 255, 0.3)"
            strokeWidth="1"
            strokeDasharray="2 2"
          />

          {/* Center eye/AI symbol */}
          <circle
            cx="20"
            cy="20"
            r="6"
            stroke="url(#shield-gradient)"
            strokeWidth="2"
            fill="none"
          />
          <circle cx="20" cy="20" r="2" fill="#00f5ff" />

          {/* Scanning line */}
          <rect x="10" y="19" width="20" height="2" fill="url(#scan-gradient)">
            <animate
              attributeName="y"
              values="10;28;10"
              dur="3s"
              repeatCount="indefinite"
            />
          </rect>

          <defs>
            <linearGradient id="shield-gradient" x1="4" y1="2" x2="36" y2="32">
              <stop offset="0%" stopColor="#00f5ff" />
              <stop offset="50%" stopColor="#39ff14" />
              <stop offset="100%" stopColor="#00f5ff" />
            </linearGradient>
            <linearGradient id="scan-gradient" x1="10" y1="0" x2="30" y2="0">
              <stop offset="0%" stopColor="transparent" />
              <stop offset="50%" stopColor="#00f5ff" stopOpacity="0.5" />
              <stop offset="100%" stopColor="transparent" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Text */}
      {showText && (
        <div className="flex flex-col">
          <span
            className={clsx(
              'font-display font-bold tracking-tight',
              sizes[size].text
            )}
          >
            <span className="text-white">Comment</span>
            <span className="gradient-text">Guard</span>
          </span>
          {size === 'lg' && (
            <span className="text-xs font-mono text-gray-500 tracking-widest uppercase">
              AI Shield System
            </span>
          )}
        </div>
      )}
    </div>
  )
}
