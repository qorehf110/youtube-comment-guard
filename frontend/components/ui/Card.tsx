'use client'

import { ReactNode } from 'react'
import { clsx } from 'clsx'

interface CardProps {
  children: ReactNode
  className?: string
  variant?: 'default' | 'glow' | 'danger'
  hover?: boolean
}

export function Card({ children, className, variant = 'default', hover = false }: CardProps) {
  const variants = {
    default: 'border-steel/50 bg-abyss/60',
    glow: 'border-cyan/30 bg-abyss/80 shadow-inner-glow',
    danger: 'border-danger/30 bg-danger/5',
  }

  return (
    <div
      className={clsx(
        `
        relative border backdrop-blur-sm
        transition-all duration-300
        `,
        variants[variant],
        hover && 'hover-lift cursor-pointer',
        className
      )}
    >
      {/* Tech corner decorations */}
      <div className="absolute -top-px -left-px w-4 h-4 border-l-2 border-t-2 border-cyan/40" />
      <div className="absolute -top-px -right-px w-4 h-4 border-r-2 border-t-2 border-cyan/40" />
      <div className="absolute -bottom-px -left-px w-4 h-4 border-l-2 border-b-2 border-cyan/40" />
      <div className="absolute -bottom-px -right-px w-4 h-4 border-r-2 border-b-2 border-cyan/40" />

      {/* Content */}
      {children}
    </div>
  )
}

// Stat Card variant
interface StatCardProps {
  label: string
  value: string | number
  icon?: ReactNode
  trend?: {
    value: number
    isPositive: boolean
  }
  color?: 'cyan' | 'green' | 'danger' | 'warning'
}

export function StatCard({ label, value, icon, trend, color = 'cyan' }: StatCardProps) {
  const colors = {
    cyan: 'text-cyan border-cyan/30',
    green: 'text-success border-success/30',
    danger: 'text-danger border-danger/30',
    warning: 'text-warning border-warning/30',
  }

  return (
    <Card className="p-6" hover>
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-xs font-mono uppercase tracking-widest text-gray-500">
            {label}
          </p>
          <p className={clsx('text-4xl font-display font-bold stat-number', colors[color])}>
            {typeof value === 'number' ? value.toLocaleString() : value}
          </p>
          {trend && (
            <div
              className={clsx(
                'flex items-center gap-1 text-sm font-mono',
                trend.isPositive ? 'text-success' : 'text-danger'
              )}
            >
              <span>{trend.isPositive ? '▲' : '▼'}</span>
              <span>{Math.abs(trend.value)}%</span>
            </div>
          )}
        </div>
        {icon && (
          <div className={clsx('p-3 border', colors[color])}>
            {icon}
          </div>
        )}
      </div>
    </Card>
  )
}
