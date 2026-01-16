'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge, ScoreBadge } from '@/components/ui/Badge'
import { api, Video, Comment } from '@/lib/api'
import { useToastStore } from '@/lib/store'
import { clsx } from 'clsx'

export default function VideoDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { addToast } = useToastStore()
  const videoId = params.id as string

  const [video, setVideo] = useState<Video | null>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [filterCriteria, setFilterCriteria] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [commentsPage, setCommentsPage] = useState(1)
  const [totalComments, setTotalComments] = useState(0)

  useEffect(() => {
    loadVideo()
  }, [videoId])

  useEffect(() => {
    if (video) {
      loadComments()
    }
  }, [video, statusFilter, commentsPage])

  const loadVideo = async () => {
    try {
      const data = await api.getVideo(videoId)
      setVideo(data)
      setFilterCriteria(data.filter_criteria || '')
    } catch (error: any) {
      addToast('error', '영상 정보를 불러오는데 실패했습니다.')
      router.push('/dashboard/videos')
    } finally {
      setIsLoading(false)
    }
  }

  const loadComments = async () => {
    try {
      const response = await api.getVideoComments(
        videoId,
        commentsPage,
        20,
        statusFilter || undefined
      )
      setComments(response.comments)
      setTotalComments(response.total)
    } catch (error: any) {
      console.error('Failed to load comments:', error)
    }
  }

  const handleSaveCriteria = async () => {
    if (!filterCriteria.trim()) {
      addToast('warning', '악성댓글 기준을 입력해주세요.')
      return
    }

    setIsSaving(true)
    try {
      const updated = await api.updateFilterCriteria(videoId, filterCriteria)
      setVideo(updated)
      addToast('success', '악성댓글 기준이 저장되었습니다.')
    } catch (error: any) {
      addToast('error', error.message || '저장에 실패했습니다.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleToggleMonitoring = async () => {
    if (!video) return

    try {
      const updated = await api.updateMonitoring(videoId, !video.is_monitoring)
      setVideo(updated)
      addToast('success', updated.is_monitoring ? '모니터링을 시작합니다.' : '모니터링을 중지했습니다.')
    } catch (error: any) {
      addToast('error', error.message || '설정 변경에 실패했습니다.')
    }
  }

  const handleAnalyze = async () => {
    setIsAnalyzing(true)
    try {
      const result = await api.analyzeVideo(videoId)
      addToast('success', `${result.analyzed_count}개 댓글 분석 완료 (삭제: ${result.deleted_count}, 보류: ${result.held_count})`)
      loadVideo()
      loadComments()
    } catch (error: any) {
      addToast('error', error.message || '분석에 실패했습니다.')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleCommentAction = async (commentId: string, action: 'delete' | 'keep') => {
    try {
      if (action === 'delete') {
        await api.deleteComment(commentId)
        addToast('success', '댓글이 삭제되었습니다.')
      } else {
        await api.keepComment(commentId)
        addToast('success', '댓글을 유지합니다.')
      }
      loadComments()
      loadVideo()
    } catch (error: any) {
      addToast('error', error.message || '처리에 실패했습니다.')
    }
  }

  if (isLoading || !video) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-32 skeleton" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="h-64 skeleton" />
            <div className="h-48 skeleton" />
          </div>
          <div className="h-96 skeleton" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Back button */}
      <button
        onClick={() => router.push('/dashboard/videos')}
        className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        <span className="font-mono text-sm">영상 목록</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Video info */}
          <Card className="overflow-hidden">
            <div className="flex flex-col sm:flex-row">
              {/* Thumbnail */}
              <div className="sm:w-64 aspect-video relative bg-abyss flex-shrink-0">
                {video.thumbnail_url ? (
                  <Image
                    src={video.thumbnail_url}
                    alt={video.title || ''}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <svg className="w-12 h-12 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="p-6 flex-1">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <h1 className="text-xl font-display font-bold text-white">
                    {video.title || 'Untitled'}
                  </h1>
                  {video.is_monitoring ? (
                    <Badge variant="success" pulse>모니터링 중</Badge>
                  ) : (
                    <Badge>OFF</Badge>
                  )}
                </div>

                <div className="text-sm text-gray-500 font-mono mb-4">
                  ID: {video.youtube_video_id}
                </div>

                {/* Stats */}
                {video.comment_stats && (
                  <div className="grid grid-cols-4 gap-4">
                    {[
                      { label: '전체', value: video.comment_stats.total, color: 'text-gray-400' },
                      { label: '삭제', value: video.comment_stats.deleted, color: 'text-danger' },
                      { label: '보류', value: video.comment_stats.held, color: 'text-held' },
                      { label: '유지', value: video.comment_stats.kept, color: 'text-success' },
                    ].map((stat, i) => (
                      <div key={i} className="text-center">
                        <div className={clsx('text-2xl font-display font-bold', stat.color)}>
                          {stat.value}
                        </div>
                        <div className="text-xs text-gray-600 font-mono">{stat.label}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* Filter criteria editor */}
          <Card className="p-6">
            <h2 className="font-display font-semibold text-white mb-4 flex items-center gap-2">
              <span className="text-cyan">//</span> 악성댓글 기준 설정
            </h2>

            <div className="space-y-4">
              <div className="relative">
                <textarea
                  value={filterCriteria}
                  onChange={(e) => setFilterCriteria(e.target.value)}
                  placeholder="예시: 욕설이나 비속어가 포함된 댓글, 다른 채널 홍보 댓글, 스팸성 반복 댓글을 삭제해주세요. 단, 건설적인 비판이나 피드백은 유지해주세요."
                  className="w-full h-32 bg-abyss border border-steel px-4 py-3 text-white placeholder:text-gray-600 resize-none focus:border-cyan focus:outline-none transition-colors"
                />
                <div className="absolute bottom-3 right-3 text-xs text-gray-600 font-mono">
                  {filterCriteria.length} 자
                </div>
              </div>

              <div className="flex items-center justify-between">
                <p className="text-xs text-gray-500">
                  자연어로 원하는 기준을 설명해주세요. AI가 이해하고 적용합니다.
                </p>
                <Button
                  size="sm"
                  onClick={handleSaveCriteria}
                  isLoading={isSaving}
                  disabled={filterCriteria === video.filter_criteria}
                >
                  저장
                </Button>
              </div>
            </div>
          </Card>

          {/* Comments list */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display font-semibold text-white flex items-center gap-2">
                <span className="text-cyan">//</span> 댓글 목록
                <span className="text-gray-500 font-mono text-sm">({totalComments})</span>
              </h2>

              {/* Status filter */}
              <div className="flex items-center gap-2">
                {['', 'held', 'deleted', 'kept'].map((status) => (
                  <button
                    key={status}
                    onClick={() => {
                      setStatusFilter(status)
                      setCommentsPage(1)
                    }}
                    className={clsx(
                      'px-3 py-1 text-xs font-mono transition-colors',
                      statusFilter === status
                        ? 'bg-cyan text-void'
                        : 'text-gray-500 hover:text-white'
                    )}
                  >
                    {status === '' && '전체'}
                    {status === 'held' && '보류'}
                    {status === 'deleted' && '삭제됨'}
                    {status === 'kept' && '유지'}
                  </button>
                ))}
              </div>
            </div>

            {comments.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500 font-mono">댓글이 없습니다</p>
              </div>
            ) : (
              <div className="space-y-3">
                {comments.map((comment, i) => (
                  <motion.div
                    key={comment.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="flex items-start gap-4 p-4 border border-steel/30 hover:border-steel/50 transition-colors"
                  >
                    {/* Score */}
                    {comment.deletion_score !== null && (
                      <div
                        className={clsx(
                          'flex-shrink-0 w-10 h-10 flex items-center justify-center border font-mono font-bold text-sm',
                          comment.deletion_score >= 90 && 'border-danger text-danger bg-danger/10',
                          comment.deletion_score >= 70 && comment.deletion_score < 90 && 'border-held text-held bg-held/10',
                          comment.deletion_score < 70 && 'border-success text-success bg-success/10'
                        )}
                      >
                        {comment.deletion_score}
                      </div>
                    )}

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge
                          variant={
                            comment.status === 'deleted' ? 'danger' :
                            comment.status === 'held' ? 'held' :
                            comment.status === 'kept' ? 'success' : 'default'
                          }
                          size="sm"
                        >
                          {comment.status === 'deleted' && '삭제됨'}
                          {comment.status === 'held' && '보류'}
                          {comment.status === 'kept' && '유지'}
                          {comment.status === 'pending' && '대기'}
                        </Badge>
                        {comment.ai_category && (
                          <Badge
                            variant={
                              comment.ai_category === 'hate' ? 'danger' :
                              comment.ai_category === 'spam' ? 'warning' :
                              comment.ai_category === 'safe' ? 'success' : 'default'
                            }
                            size="sm"
                          >
                            {comment.ai_category === 'hate' && '혐오'}
                            {comment.ai_category === 'spam' && '스팸'}
                            {comment.ai_category === 'irrelevant' && '무관'}
                            {comment.ai_category === 'safe' && '안전'}
                          </Badge>
                        )}
                      </div>
                      <p className="text-gray-300 text-sm mb-1">
                        {comment.content}
                      </p>
                      <div className="flex items-center gap-3 text-xs text-gray-600 font-mono">
                        <span>@{comment.author_name}</span>
                        {comment.ai_reason && (
                          <>
                            <span>•</span>
                            <span className="text-gray-500">{comment.ai_reason}</span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Actions for held comments */}
                    {comment.status === 'held' && (
                      <div className="flex-shrink-0 flex gap-2">
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleCommentAction(comment.id, 'delete')}
                        >
                          삭제
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleCommentAction(comment.id, 'keep')}
                        >
                          유지
                        </Button>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Actions */}
          <Card className="p-6">
            <h2 className="font-display font-semibold text-white mb-4 flex items-center gap-2">
              <span className="text-cyan">//</span> 작업
            </h2>

            <div className="space-y-3">
              <Button
                className="w-full"
                onClick={handleAnalyze}
                isLoading={isAnalyzing}
                disabled={!video.filter_criteria}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                댓글 분석 실행
              </Button>

              <Button
                variant={video.is_monitoring ? 'danger' : 'secondary'}
                className="w-full"
                onClick={handleToggleMonitoring}
                disabled={!video.filter_criteria}
              >
                {video.is_monitoring ? (
                  <>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                    </svg>
                    모니터링 중지
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    모니터링 시작
                  </>
                )}
              </Button>

              <a
                href={`https://www.youtube.com/watch?v=${video.youtube_video_id}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="ghost" className="w-full">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z" />
                  </svg>
                  YouTube에서 보기
                </Button>
              </a>
            </div>

            {!video.filter_criteria && (
              <p className="mt-4 text-xs text-warning">
                ⚠ 악성댓글 기준을 설정해야 분석 및 모니터링을 사용할 수 있습니다.
              </p>
            )}
          </Card>

          {/* Quick stats */}
          {video.comment_stats && video.comment_stats.total > 0 && (
            <Card className="p-6">
              <h2 className="font-display font-semibold text-white mb-4 flex items-center gap-2">
                <span className="text-cyan">//</span> 분석 결과
              </h2>

              <div className="space-y-3">
                {/* Progress bars */}
                {[
                  { label: '삭제됨', value: video.comment_stats.deleted, color: 'bg-danger' },
                  { label: '보류', value: video.comment_stats.held, color: 'bg-held' },
                  { label: '유지', value: video.comment_stats.kept, color: 'bg-success' },
                ].map((item, i) => (
                  <div key={i}>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-gray-400">{item.label}</span>
                      <span className="font-mono text-white">{item.value}</span>
                    </div>
                    <div className="h-2 bg-steel/50 rounded-full overflow-hidden">
                      <div
                        className={clsx('h-full transition-all', item.color)}
                        style={{ width: `${(item.value / video.comment_stats!.total) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {video.last_checked_at && (
                <div className="mt-4 pt-4 border-t border-steel/30 text-xs text-gray-600 font-mono">
                  마지막 분석: {new Date(video.last_checked_at).toLocaleString('ko-KR')}
                </div>
              )}
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
