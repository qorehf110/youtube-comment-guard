'use client'

import { forwardRef, InputHTMLAttributes } from 'react'
import { clsx } from 'clsx'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  leftIcon?: React.ReactNode
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, leftIcon, className, ...props }, ref) => {
    return (
      <div className="space-y-2">
        {label && (
          <label className="block text-sm font-mono text-gray-400 uppercase tracking-wider">
            {label}
          </label>
        )}
        <div className="relative group">
          {leftIcon && (
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-cyan transition-colors">
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            className={clsx(
              `
              w-full bg-abyss/80 text-white
              border border-steel
              rounded-none
              px-4 py-3 font-body
              placeholder:text-gray-600
              transition-all duration-200
              focus:border-cyan focus:shadow-glow focus:bg-abyss
              hover:border-gray-600
              `,
              leftIcon && 'pl-12',
              error && 'border-danger focus:border-danger focus:shadow-glow-danger',
              className
            )}
            {...props}
          />
          {/* Corner accents */}
          <div className="absolute top-0 left-0 w-3 h-3 border-l border-t border-cyan/30 group-focus-within:border-cyan transition-colors" />
          <div className="absolute top-0 right-0 w-3 h-3 border-r border-t border-cyan/30 group-focus-within:border-cyan transition-colors" />
          <div className="absolute bottom-0 left-0 w-3 h-3 border-l border-b border-cyan/30 group-focus-within:border-cyan transition-colors" />
          <div className="absolute bottom-0 right-0 w-3 h-3 border-r border-b border-cyan/30 group-focus-within:border-cyan transition-colors" />
        </div>
        {error && (
          <p className="text-sm text-danger font-mono flex items-center gap-2">
            <span className="w-1 h-1 bg-danger rounded-full animate-pulse" />
            {error}
          </p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'
