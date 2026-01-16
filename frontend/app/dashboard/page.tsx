'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { Card, StatCard } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { api, DashboardStats, Activity } from '@/lib/api'
import { useAuthStore, useToastStore } from '@/lib/store'
import { clsx } from 'clsx'

export default function DashboardPage() {
  const { user } = useAuthStore()
  const { addToast } = useToastStore()

  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [activities, setActivities] = useState<Activity[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [statsData, activityData] = await Promise.all([
        api.getDashboardStats(),
        api.getRecentActivity(10),
      ])
      setStats(statsData)
      setActivities(activityData.activities)
    } catch (error: any) {
      addToast('error', '데이터를 불러오는데 실패했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'deleted':
        return <Badge variant="danger">삭제됨</Badge>
      case 'held':
        return <Badge variant="held">보류</Badge>
      case 'kept':
        return <Badge variant="success">유지</Badge>
      default:
        return <Badge>대기중</Badge>
    }
  }

  const getCategoryBadge = (category: string) => {
    switch (category) {
      case 'hate':
        return <Badge variant="danger" size="sm">혐오</Badge>
      case 'spam':
        return <Badge variant="warning" size="sm">스팸</Badge>
      case 'irrelevant':
        return <Badge size="sm">무관</Badge>
      default:
        return <Badge variant="success" size="sm">안전</Badge>
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        {/* Skeleton stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 skeleton rounded-none" />
          ))}
        </div>
        {/* Skeleton activity */}
        <div className="h-96 skeleton rounded-none" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      {user && !user.youtube_connected && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card variant="glow" className="p-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 flex items-center justify-center border border-cyan/50 bg-cyan/10">
                  <svg className="w-6 h-6 text-cyan" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-display font-semibold text-white">
                    YouTube 채널을 연결하세요
                  </h3>
                  <p className="text-sm text-gray-400">
                    채널을 연결해야 댓글 분석 및 관리를 시작할 수 있습니다.
                  </p>
                </div>
              </div>
              <Button
                onClick={async () => {
                  try {
                    const { auth_url } = await api.getYouTubeAuthUrl()
                    window.location.href = auth_url
                  } catch (error) {
                    addToast('error', 'YouTube 연동에 실패했습니다.')
                  }
                }}
              >
                YouTube 연결하기
              </Button>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <StatCard
            label="총 영상"
            value={stats?.videos.total || 0}
            icon={
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            }
            color="cyan"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <StatCard
            label="분석된 댓글"
            value={stats?.comments.total || 0}
            icon={
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
              </svg>
            }
            color="cyan"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <StatCard
            label="삭제된 댓글"
            value={stats?.comments.deleted || 0}
            icon={
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            }
            color="green"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <StatCard
            label="검토 대기"
            value={stats?.comments.held || 0}
            icon={
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
            color="warning"
          />
        </motion.div>
      </div>

      {/* Comment Stats Breakdown */}
      {stats && stats.comments.total > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="p-6">
            <h3 className="font-display font-semibold text-white mb-4 flex items-center gap-2">
              <span className="text-cyan">//</span> 댓글 처리 현황
            </h3>

            <div className="grid grid-cols-4 gap-4 mb-4">
              {[
                { label: '삭제됨', value: stats.comments.deleted, color: 'bg-danger' },
                { label: '보류', value: stats.comments.held, color: 'bg-held' },
                { label: '유지', value: stats.comments.kept, color: 'bg-success' },
                { label: '대기중', value: stats.comments.pending, color: 'bg-gray-600' },
              ].map((item, i) => (
                <div key={i} className="text-center">
                  <div className="text-2xl font-display font-bold text-white mb-1">
                    {item.value}
                  </div>
                  <div className="text-xs text-gray-500 font-mono uppercase flex items-center justify-center gap-1">
                    <span className={clsx('w-2 h-2 rounded-full', item.color)} />
                    {item.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Progress bar */}
            <div className="h-3 bg-steel/50 rounded-full overflow-hidden flex">
              {stats.comments.total > 0 && (
                <>
                  <div
                    className="h-full bg-danger transition-all"
                    style={{ width: `${(stats.comments.deleted / stats.comments.total) * 100}%` }}
                  />
                  <div
                    className="h-full bg-held transition-all"
                    style={{ width: `${(stats.comments.held / stats.comments.total) * 100}%` }}
                  />
                  <div
                    className="h-full bg-success transition-all"
                    style={{ width: `${(stats.comments.kept / stats.comments.total) * 100}%` }}
                  />
                  <div
                    className="h-full bg-gray-600 transition-all"
                    style={{ width: `${(stats.comments.pending / stats.comments.total) * 100}%` }}
                  />
                </>
              )}
            </div>
          </Card>
        </motion.div>
      )}

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-display font-semibold text-white flex items-center gap-2">
              <span className="text-cyan">//</span> 최근 활동
            </h3>
            <Link href="/dashboard/comments">
              <Button variant="ghost" size="sm">
                전체 보기
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Button>
            </Link>
          </div>

          {activities.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto mb-4 border border-steel/50 flex items-center justify-center">
                <svg className="w-8 h-8 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <p className="text-gray-500 font-mono">아직 활동 내역이 없습니다</p>
              <p className="text-sm text-gray-600 mt-1">영상의 댓글을 분석해보세요</p>
            </div>
          ) : (
            <div className="space-y-3">
              {activities.map((activity, i) => (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 * i }}
                  className="flex items-start gap-4 p-4 border border-steel/30 hover:border-steel/50 transition-colors"
                >
                  {/* Score indicator */}
                  <div
                    className={clsx(
                      'flex-shrink-0 w-10 h-10 flex items-center justify-center border font-mono font-bold text-sm',
                      activity.deletion_score >= 90 && 'border-danger text-danger bg-danger/10',
                      activity.deletion_score >= 70 && activity.deletion_score < 90 && 'border-held text-held bg-held/10',
                      activity.deletion_score < 70 && 'border-success text-success bg-success/10'
                    )}
                  >
                    {activity.deletion_score}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      {getStatusBadge(activity.status)}
                      {getCategoryBadge(activity.ai_category)}
                    </div>
                    <p className="text-gray-300 text-sm truncate mb-1">
                      "{activity.content_preview}"
                    </p>
                    <div className="flex items-center gap-3 text-xs text-gray-500 font-mono">
                      <span>@{activity.author_name}</span>
                      <span>•</span>
                      <span>{activity.video_title}</span>
                    </div>
                  </div>

                  {/* Time */}
                  <div className="flex-shrink-0 text-xs text-gray-600 font-mono">
                    {new Date(activity.processed_at).toLocaleDateString('ko-KR', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </Card>
      </motion.div>

      {/* Quick Actions */}
      {user?.youtube_connected && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Link href="/dashboard/videos">
              <Card className="p-6 group" hover>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 flex items-center justify-center border border-cyan/50 bg-cyan/10 group-hover:bg-cyan/20 transition-colors">
                    <svg className="w-6 h-6 text-cyan" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-display font-semibold text-white group-hover:text-cyan transition-colors">
                      영상 관리하기
                    </h3>
                    <p className="text-sm text-gray-500">
                      영상별 악성댓글 기준을 설정하고 분석을 실행하세요
                    </p>
                  </div>
                  <svg className="w-5 h-5 text-gray-600 group-hover:text-cyan ml-auto transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </Card>
            </Link>

            {stats && stats.comments.held > 0 && (
              <Link href="/dashboard/comments">
                <Card variant="danger" className="p-6 group" hover>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 flex items-center justify-center border border-held/50 bg-held/10 group-hover:bg-held/20 transition-colors">
                      <svg className="w-6 h-6 text-held" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-display font-semibold text-white group-hover:text-held transition-colors">
                        {stats.comments.held}개 댓글 검토 필요
                      </h3>
                      <p className="text-sm text-gray-500">
                        AI가 판단하기 어려운 댓글을 직접 검토하세요
                      </p>
                    </div>
                    <svg className="w-5 h-5 text-gray-600 group-hover:text-held ml-auto transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </Card>
              </Link>
            )}
          </div>
        </motion.div>
      )}
    </div>
  )
}
