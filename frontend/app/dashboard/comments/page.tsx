'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge, ScoreBadge } from '@/components/ui/Badge'
import { api, Comment } from '@/lib/api'
import { useToastStore } from '@/lib/store'
import { clsx } from 'clsx'

export default function HeldCommentsPage() {
  const { addToast } = useToastStore()

  const [comments, setComments] = useState<Comment[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [processingIds, setProcessingIds] = useState<Set<string>>(new Set())
  const [isBulkProcessing, setIsBulkProcessing] = useState(false)
  const pageSize = 20

  useEffect(() => {
    loadComments()
  }, [page])

  const loadComments = async () => {
    try {
      setIsLoading(true)
      const response = await api.getHeldComments(page, pageSize)
      setComments(response.comments)
      setTotal(response.total)
      setSelectedIds(new Set())
    } catch (error: any) {
      addToast('error', '보류 댓글을 불러오는데 실패했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleAction = async (commentId: string, action: 'delete' | 'keep') => {
    setProcessingIds(prev => new Set(prev).add(commentId))
    try {
      if (action === 'delete') {
        await api.deleteComment(commentId)
      } else {
        await api.keepComment(commentId)
      }
      addToast('success', action === 'delete' ? '댓글이 삭제되었습니다.' : '댓글이 유지되었습니다.')
      setComments(prev => prev.filter(c => c.id !== commentId))
      setTotal(prev => prev - 1)
      setSelectedIds(prev => {
        const next = new Set(prev)
        next.delete(commentId)
        return next
      })
    } catch (error: any) {
      addToast('error', error.message || '작업에 실패했습니다.')
    } finally {
      setProcessingIds(prev => {
        const next = new Set(prev)
        next.delete(commentId)
        return next
      })
    }
  }

  const handleBulkAction = async (action: 'delete' | 'keep') => {
    if (selectedIds.size === 0) return

    setIsBulkProcessing(true)
    const ids = Array.from(selectedIds)

    try {
      if (action === 'delete') {
        await api.bulkDeleteComments(ids)
      } else {
        // Keep comments one by one (no bulk keep API)
        await Promise.all(ids.map(id => api.keepComment(id)))
      }
      addToast('success', `${ids.length}개 댓글이 ${action === 'delete' ? '삭제' : '유지'}되었습니다.`)
      setComments(prev => prev.filter(c => !selectedIds.has(c.id)))
      setTotal(prev => prev - ids.length)
      setSelectedIds(new Set())
    } catch (error: any) {
      addToast('error', error.message || '일괄 작업에 실패했습니다.')
    } finally {
      setIsBulkProcessing(false)
    }
  }

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const toggleSelectAll = () => {
    if (selectedIds.size === comments.length) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(comments.map(c => c.id)))
    }
  }

  const totalPages = Math.ceil(total / pageSize)

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="h-8 w-48 skeleton" />
          <div className="h-10 w-64 skeleton" />
        </div>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-32 skeleton" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">보류 댓글</h1>
          <p className="text-gray-500 font-mono text-sm">
            검토가 필요한 댓글 {total}개
          </p>
        </div>

        {/* Bulk actions */}
        <AnimatePresence>
          {selectedIds.size > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex items-center gap-3"
            >
              <span className="text-sm text-cyan font-mono">
                {selectedIds.size}개 선택됨
              </span>
              <Button
                variant="danger"
                size="sm"
                onClick={() => handleBulkAction('delete')}
                isLoading={isBulkProcessing}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                일괄 삭제
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleBulkAction('keep')}
                isLoading={isBulkProcessing}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                일괄 유지
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Comments list */}
      {comments.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="w-20 h-20 mx-auto mb-6 border border-steel/50 flex items-center justify-center">
            <svg className="w-10 h-10 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-xl font-display font-semibold text-white mb-2">
            검토할 댓글이 없습니다
          </h3>
          <p className="text-gray-500">
            모든 보류 댓글을 처리했습니다.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {/* Select all header */}
          <div className="flex items-center gap-4 px-4 py-2 border-b border-steel/30">
            <button
              onClick={toggleSelectAll}
              className={clsx(
                'w-5 h-5 border-2 flex items-center justify-center transition-colors',
                selectedIds.size === comments.length
                  ? 'bg-cyan border-cyan text-void'
                  : 'border-steel/50 hover:border-cyan'
              )}
            >
              {selectedIds.size === comments.length && (
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              )}
            </button>
            <span className="text-sm text-gray-500">전체 선택</span>
          </div>

          {/* Comment cards */}
          {comments.map((comment, i) => {
            const isSelected = selectedIds.has(comment.id)
            const isProcessing = processingIds.has(comment.id)

            return (
              <motion.div
                key={comment.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <Card
                  className={clsx(
                    'p-4 transition-all',
                    isSelected && 'ring-1 ring-cyan',
                    isProcessing && 'opacity-50'
                  )}
                >
                  <div className="flex gap-4">
                    {/* Checkbox */}
                    <button
                      onClick={() => toggleSelect(comment.id)}
                      disabled={isProcessing}
                      className={clsx(
                        'w-5 h-5 border-2 flex-shrink-0 flex items-center justify-center transition-colors mt-1',
                        isSelected
                          ? 'bg-cyan border-cyan text-void'
                          : 'border-steel/50 hover:border-cyan'
                      )}
                    >
                      {isSelected && (
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </button>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      {/* Video link */}
                      <Link
                        href={`/dashboard/videos/${comment.video_id}`}
                        className="flex items-center gap-2 mb-3 text-sm text-gray-500 hover:text-cyan transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                        <span>영상 보기</span>
                      </Link>

                      {/* Author & Score */}
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-medium text-white">
                          {comment.author_name}
                        </span>
                        {comment.deletion_score !== null && comment.deletion_score !== undefined && (
                          <ScoreBadge score={comment.deletion_score} />
                        )}
                        <Badge variant="warning">보류</Badge>
                      </div>

                      {/* Comment text */}
                      <p className="text-gray-300 mb-3 whitespace-pre-wrap">
                        {comment.content}
                      </p>

                      {/* AI Reason */}
                      {comment.ai_reason && (
                        <div className="text-xs text-gray-500 bg-abyss p-2 border-l-2 border-held mb-3">
                          <span className="text-held font-mono">AI 분석:</span>{' '}
                          {comment.ai_reason}
                        </div>
                      )}

                      {/* Meta & Actions */}
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-600 font-mono">
                          {new Date(comment.created_at).toLocaleDateString('ko-KR', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>

                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleAction(comment.id, 'keep')}
                            disabled={isProcessing}
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            유지
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleAction(comment.id, 'delete')}
                            disabled={isProcessing}
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            삭제
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            )
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Button>

          <div className="flex items-center gap-1">
            {[...Array(Math.min(totalPages, 10))].map((_, i) => {
              const pageNum = i + 1
              return (
                <button
                  key={i}
                  onClick={() => setPage(pageNum)}
                  className={clsx(
                    'w-8 h-8 flex items-center justify-center font-mono text-sm transition-colors',
                    page === pageNum
                      ? 'bg-cyan text-void'
                      : 'text-gray-500 hover:text-white'
                  )}
                >
                  {pageNum}
                </button>
              )
            })}
            {totalPages > 10 && (
              <span className="text-gray-500 px-2">...</span>
            )}
          </div>

          <Button
            variant="ghost"
            size="sm"
            disabled={page === totalPages}
            onClick={() => setPage(page + 1)}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Button>
        </div>
      )}
    </div>
  )
}
