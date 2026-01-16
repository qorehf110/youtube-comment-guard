'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import Image from 'next/image'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { api, Video } from '@/lib/api'
import { useToastStore } from '@/lib/store'
import { clsx } from 'clsx'

export default function VideosPage() {
  const { addToast } = useToastStore()

  const [videos, setVideos] = useState<Video[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSyncing, setIsSyncing] = useState(false)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const pageSize = 12

  useEffect(() => {
    loadVideos()
  }, [page])

  const loadVideos = async () => {
    try {
      const response = await api.getVideos(page, pageSize)
      setVideos(response.videos)
      setTotal(response.total)
    } catch (error: any) {
      addToast('error', '영상 목록을 불러오는데 실패했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSync = async () => {
    setIsSyncing(true)
    try {
      const result = await api.syncVideos()
      addToast('success', `${result.synced_count}개 영상 동기화 완료 (신규: ${result.new_videos})`)
      loadVideos()
    } catch (error: any) {
      addToast('error', error.message || '동기화에 실패했습니다.')
    } finally {
      setIsSyncing(false)
    }
  }

  const totalPages = Math.ceil(total / pageSize)

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="h-8 w-48 skeleton" />
          <div className="h-10 w-32 skeleton" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-64 skeleton" />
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
          <h1 className="text-2xl font-display font-bold text-white">영상 관리</h1>
          <p className="text-gray-500 font-mono text-sm">
            총 {total}개 영상
          </p>
        </div>
        <Button onClick={handleSync} isLoading={isSyncing}>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          YouTube 동기화
        </Button>
      </div>

      {/* Videos Grid */}
      {videos.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="w-20 h-20 mx-auto mb-6 border border-steel/50 flex items-center justify-center">
            <svg className="w-10 h-10 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="text-xl font-display font-semibold text-white mb-2">
            영상이 없습니다
          </h3>
          <p className="text-gray-500 mb-6">
            YouTube에서 영상을 동기화해주세요.
          </p>
          <Button onClick={handleSync} isLoading={isSyncing}>
            지금 동기화하기
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {videos.map((video, i) => (
            <motion.div
              key={video.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Link href={`/dashboard/videos/${video.id}`}>
                <Card className="overflow-hidden group" hover>
                  {/* Thumbnail */}
                  <div className="relative aspect-video bg-abyss">
                    {video.thumbnail_url ? (
                      <Image
                        src={video.thumbnail_url}
                        alt={video.title || ''}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <svg className="w-12 h-12 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}

                    {/* Monitoring badge */}
                    <div className="absolute top-3 right-3">
                      {video.is_monitoring ? (
                        <Badge variant="success" pulse>
                          <span className="w-1.5 h-1.5 bg-success rounded-full animate-pulse" />
                          모니터링 중
                        </Badge>
                      ) : (
                        <Badge>
                          모니터링 OFF
                        </Badge>
                      )}
                    </div>

                    {/* Hover overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-void via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <h3 className="font-semibold text-white mb-2 line-clamp-2 group-hover:text-cyan transition-colors">
                      {video.title || 'Untitled'}
                    </h3>

                    {/* Filter criteria preview */}
                    {video.filter_criteria ? (
                      <p className="text-xs text-gray-500 line-clamp-2 mb-3">
                        {video.filter_criteria}
                      </p>
                    ) : (
                      <p className="text-xs text-warning mb-3">
                        ⚠ 악성댓글 기준 미설정
                      </p>
                    )}

                    {/* Stats */}
                    {video.comment_stats && (
                      <div className="flex items-center gap-3 text-xs font-mono">
                        <span className="text-gray-500">
                          총 {video.comment_stats.total}
                        </span>
                        {video.comment_stats.deleted > 0 && (
                          <span className="text-danger">
                            삭제 {video.comment_stats.deleted}
                          </span>
                        )}
                        {video.comment_stats.held > 0 && (
                          <span className="text-held">
                            보류 {video.comment_stats.held}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Last checked */}
                    {video.last_checked_at && (
                      <div className="mt-3 pt-3 border-t border-steel/30 text-xs text-gray-600 font-mono">
                        마지막 분석: {new Date(video.last_checked_at).toLocaleDateString('ko-KR', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    )}
                  </div>
                </Card>
              </Link>
            </motion.div>
          ))}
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
            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                className={clsx(
                  'w-8 h-8 flex items-center justify-center font-mono text-sm transition-colors',
                  page === i + 1
                    ? 'bg-cyan text-void'
                    : 'text-gray-500 hover:text-white'
                )}
              >
                {i + 1}
              </button>
            ))}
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
