'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { api } from '@/lib/api'
import { useAuthStore, useToastStore } from '@/lib/store'

export default function SettingsPage() {
  const { user } = useAuthStore()
  const { addToast } = useToastStore()

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()

    if (newPassword !== confirmPassword) {
      addToast('error', '새 비밀번호가 일치하지 않습니다.')
      return
    }

    if (newPassword.length < 8) {
      addToast('error', '비밀번호는 8자 이상이어야 합니다.')
      return
    }

    setIsLoading(true)
    try {
      await api.changePassword(currentPassword, newPassword)
      addToast('success', '비밀번호가 변경되었습니다.')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (error: any) {
      addToast('error', error.message || '비밀번호 변경에 실패했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDisconnectYouTube = async () => {
    if (!confirm('YouTube 연결을 해제하시겠습니까?')) return

    try {
      await api.disconnectYouTube()
      addToast('success', 'YouTube 연결이 해제되었습니다.')
      window.location.reload()
    } catch (error: any) {
      addToast('error', error.message || 'YouTube 연결 해제에 실패했습니다.')
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-display font-bold text-white">설정</h1>
        <p className="text-gray-500 font-mono text-sm">계정 및 연동 설정</p>
      </div>

      {/* Account Info */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-white mb-4">계정 정보</h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between py-2 border-b border-steel/30">
            <span className="text-gray-400">이메일</span>
            <span className="text-white font-mono">{user?.email}</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-steel/30">
            <span className="text-gray-400">플랜</span>
            <span className="text-cyan font-mono uppercase">{user?.subscription_plan}</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-gray-400">크레딧</span>
            <span className="text-neon-green font-mono">{user?.credits.toLocaleString()}</span>
          </div>
        </div>
      </Card>

      {/* Change Password */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-white mb-4">비밀번호 변경</h2>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <Input
            label="현재 비밀번호"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="현재 비밀번호 입력"
            required
          />
          <Input
            label="새 비밀번호"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="8자 이상"
            required
          />
          <Input
            label="새 비밀번호 확인"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="새 비밀번호 다시 입력"
            required
          />
          <Button type="submit" isLoading={isLoading}>
            비밀번호 변경
          </Button>
        </form>
      </Card>

      {/* YouTube Connection */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-white mb-4">YouTube 연동</h2>
        {user?.youtube_connected ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-success rounded-full animate-pulse" />
              <span className="text-white">YouTube 연결됨</span>
              <span className="text-gray-500 font-mono text-sm">
                {user.youtube_channel_id}
              </span>
            </div>
            <Button variant="danger" onClick={handleDisconnectYouTube}>
              YouTube 연결 해제
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-gray-600 rounded-full" />
              <span className="text-gray-400">YouTube 미연결</span>
            </div>
            <Button
              onClick={async () => {
                try {
                  const { auth_url } = await api.getYouTubeAuthUrl()
                  window.location.href = auth_url
                } catch (error: any) {
                  addToast('error', 'YouTube 연동에 실패했습니다.')
                }
              }}
            >
              YouTube 연결하기
            </Button>
          </div>
        )}
      </Card>
    </div>
  )
}
