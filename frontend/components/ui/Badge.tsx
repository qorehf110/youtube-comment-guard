'use client'

import { clsx } from 'clsx'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'success' | 'danger' | 'warning' | 'held'
  size?: 'sm' | 'md'
  pulse?: boolean
}

export function Badge({
  children,
  variant = 'default',
  size = 'md',
  pulse = false,
}: BadgeProps) {
  const variants = {
    default: 'bg-cyan/20 text-cyan border-cyan/30',
    success: 'bg-success/20 text-success border-success/30',
    danger: 'bg-danger/20 text-danger border-danger/30',
    warning: 'bg-warning/20 text-warning border-warning/30',
    held: 'bg-held/20 text-held border-held/30',
  }

  const sizes = {
    sm: 'px-2 py-0.5 text-[10px]',
    md: 'px-3 py-1 text-xs',
  }

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 font-mono uppercase tracking-wider border',
        variants[variant],
        sizes[size],
        pulse && 'badge-pulse'
      )}
    >
      {variant !== 'default' && (
        <span
          className={clsx(
            'w-1.5 h-1.5 rounded-full',
            variant === 'success' && 'bg-success',
            variant === 'danger' && 'bg-danger',
            variant === 'warning' && 'bg-warning',
            variant === 'held' && 'bg-held'
          )}
        />
      )}
      {children}
    </span>
  )
}

// Score badge with gradient
interface ScoreBadgeProps {
  score: number
  showLabel?: boolean
}

export function ScoreBadge({ score, showLabel = true }: ScoreBadgeProps) {
  const getColor = () => {
    if (score >= 90) return 'danger'
    if (score >= 70) return 'held'
    if (score >= 40) return 'warning'
    return 'success'
  }

  const getLabel = () => {
    if (score >= 90) return '즉시 삭제'
    if (score >= 70) return '검토 필요'
    if (score >= 40) return '주의'
    return '안전'
  }

  const color = getColor()
  const colorClasses = {
    danger: 'from-danger to-danger/50 text-danger border-danger',
    held: 'from-held to-held/50 text-held border-held',
    warning: 'from-warning to-warning/50 text-warning border-warning',
    success: 'from-success to-success/50 text-success border-success',
  }

  return (
    <div className="flex items-center gap-2">
      <div
        className={clsx(
          'relative w-12 h-12 flex items-center justify-center border-2',
          'font-mono font-bold text-lg',
          colorClasses[color]
        )}
        style={{
          clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
        }}
      >
        {score}
      </div>
      {showLabel && (
        <div className="space-y-0.5">
          <p className={clsx('text-sm font-semibold', `text-${color}`)}>{getLabel()}</p>
          <p className="text-xs text-gray-500 font-mono">삭제 점수</p>
        </div>
      )}
    </div>
  )
}
