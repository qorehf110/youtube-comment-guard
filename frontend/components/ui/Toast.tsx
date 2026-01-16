'use client'

import { useToastStore } from '@/lib/store'
import { clsx } from 'clsx'
import { motion, AnimatePresence } from 'framer-motion'

const icons = {
  success: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
  ),
  error: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  ),
  warning: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
      />
    </svg>
  ),
  info: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  ),
}

export function ToastContainer() {
  const { toasts, removeToast } = useToastStore()

  return (
    <div className="fixed bottom-6 right-6 z-50 space-y-3">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, x: 100, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.9 }}
            className={clsx(
              'relative flex items-center gap-3 px-5 py-4 min-w-[320px]',
              'bg-abyss border backdrop-blur-md',
              'font-mono text-sm',
              toast.type === 'success' && 'border-success/50 text-success',
              toast.type === 'error' && 'border-danger/50 text-danger',
              toast.type === 'warning' && 'border-warning/50 text-warning',
              toast.type === 'info' && 'border-cyan/50 text-cyan'
            )}
          >
            {/* Icon */}
            <span className="flex-shrink-0">{icons[toast.type]}</span>

            {/* Message */}
            <span className="flex-1 text-gray-200">{toast.message}</span>

            {/* Close button */}
            <button
              onClick={() => removeToast(toast.id)}
              className="flex-shrink-0 text-gray-500 hover:text-white transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Progress bar */}
            <motion.div
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: 5, ease: 'linear' }}
              className={clsx(
                'absolute bottom-0 left-0 right-0 h-0.5 origin-left',
                toast.type === 'success' && 'bg-success',
                toast.type === 'error' && 'bg-danger',
                toast.type === 'warning' && 'bg-warning',
                toast.type === 'info' && 'bg-cyan'
              )}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
