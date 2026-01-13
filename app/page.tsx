'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { lessons } from '@/data/lessons';
import { titles } from '@/data/titles';
import { User } from '@/types';
import { signOut } from 'next-auth/react';
import NotificationBell from '@/components/NotificationBell';

export default function Home() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [user, setUser] = useState<User>({
    id: '1',
    username: 'Player',
    xp: 0,
    level: 1,
    streak: 3,
    completedLessons: [],
  });
  const [userProgress, setUserProgress] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [leaderboard, setLeaderboard] = useState<Array<{rank: number, name: string, xp: number, id: string}>>([]);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
  }, [status, router]);

  useEffect(() => {
    const fetchProgress = async () => {
      if (session?.user) {
        try {
          // Update daily activity and streak
          await fetch('/api/daily-activity', { method: 'POST' });

          // Fetch updated user data
          const userResponse = await fetch('/api/user');
          if (userResponse.ok) {
            const userData = await userResponse.json();
            setUser({
              id: userData.user.id,
              username: userData.user.name || 'Player',
              xp: userData.user.xp,
              level: userData.user.level,
              streak: userData.user.streak,
              completedLessons: userProgress,
            });
          }

          const response = await fetch('/api/progress');
          if (response.ok) {
            const data = await response.json();
            const completedLessonIds = data.progress
              .filter((p: any) => p.completed)
              .map((p: any) => p.lessonId);
            setUserProgress(completedLessonIds);
          }
        } catch (error) {
          console.error('Error fetching progress:', error);
        } finally {
          setLoading(false);
        }
      }
    };

    if (status === 'authenticated') {
      fetchProgress();
    }
  }, [session, status]);

  useEffect(() => {
    if (session?.user && user.id === '1') {
      // Only update from session if we haven't fetched user data yet
      setUser({
        id: session.user.id,
        username: session.user.name || 'Player',
        xp: session.user.xp,
        level: session.user.level,
        streak: session.user.streak,
        completedLessons: userProgress,
      });
    }
  }, [session, userProgress, user.id]);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const response = await fetch('/api/leaderboard');
        if (response.ok) {
          const data = await response.json();
          setLeaderboard(data.leaderboard || []);
        }
      } catch (error) {
        console.error('Error fetching leaderboard:', error);
      }
    };

    if (status === 'authenticated') {
      fetchLeaderboard();
    }
  }, [status]);

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="text-2xl font-bold text-cyan-400">Loading Arena...</div>
        </div>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    return null;
  }

  const levelProgress = (user.xp % 100);
  const nextLevelXp = 100;

  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-hidden relative">
      {/* Animated Background */}
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-cyan-900/20 via-slate-950 to-purple-900/20"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMzLjMxNCAwIDYgMi42ODYgNiA2cy0yLjY4NiA2LTYgNi02LTIuNjg2LTYtNiAyLjY4Ni02IDYtNnoiIHN0cm9rZT0iIzA4OTFiMiIgc3Ryb2tlLW9wYWNpdHk9Ii4xIi8+PC9nPjwvc3ZnPg==')] opacity-30"></div>
      </div>

      {/* Top Navigation */}
      <nav className="relative z-10 border-b border-cyan-500/20 bg-slate-900/50 backdrop-blur-xl">
        <div className="max-w-screen-2xl mx-auto px-4 lg:px-8 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-purple-500">
                CLASH ACADEMY
              </div>
              <div className="hidden md:flex items-center space-x-2 text-xs bg-cyan-500/10 px-3 py-1 rounded-full border border-cyan-500/30">
                <span className="text-cyan-400">●</span>
                <span className="text-gray-400">ONLINE</span>
              </div>
            </div>

            <div className="flex items-center space-x-6">
              {/* Analytics Button */}
              <button
                onClick={() => router.push('/analytics')}
                className="hidden sm:flex items-center space-x-2 bg-gradient-to-r from-orange-500/20 to-red-500/20 hover:from-orange-500/30 hover:to-red-500/30 text-orange-300 px-4 py-2 rounded-lg border border-orange-500/30 transition-all duration-200 font-semibold"
              >
                <span>Analytics</span>
              </button>

              {/* Forum Button */}
              <button
                onClick={() => router.push('/forum')}
                className="hidden sm:flex items-center space-x-2 bg-gradient-to-r from-green-500/20 to-teal-500/20 hover:from-green-500/30 hover:to-teal-500/30 text-green-300 px-4 py-2 rounded-lg border border-green-500/30 transition-all duration-200 font-semibold"
              >
                <span>Forum</span>
              </button>

              {/* Arenas Button */}
              <button
                onClick={() => router.push('/arenas')}
                className="hidden sm:flex items-center space-x-2 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 hover:from-cyan-500/30 hover:to-blue-500/30 text-cyan-300 px-4 py-2 rounded-lg border border-cyan-500/30 transition-all duration-200 font-semibold"
              >
                <span>Arenas</span>
              </button>

              {/* Cards Button */}
              <button
                onClick={() => router.push('/cards')}
                className="hidden sm:flex items-center space-x-2 bg-gradient-to-r from-purple-500/20 to-pink-500/20 hover:from-purple-500/30 hover:to-pink-500/30 text-purple-300 px-4 py-2 rounded-lg border border-purple-500/30 transition-all duration-200 font-semibold"
              >
                <span>Cards</span>
              </button>

              {/* Notifications */}
              <NotificationBell />

              {/* User Profile */}
              <button
                onClick={() => router.push('/profile')}
                className="flex items-center space-x-4 hover:opacity-80 transition-opacity"
              >
                <div className="text-right hidden sm:block">
                  <div className="text-sm font-bold text-cyan-400">{user.username}</div>
                  <div className="text-xs text-gray-500">Level {user.level}</div>
                </div>
                <div className="relative">
                  {session?.user?.image ? (
                    <img
                      src={session.user.image}
                      alt={user.username}
                      className="w-12 h-12 rounded-full object-cover border-2 border-cyan-400/50 hover:border-cyan-400 transition-all"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center font-bold text-lg border-2 border-cyan-400/50 hover:border-cyan-400 transition-all">
                      {user.username?.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-amber-500 rounded-full flex items-center justify-center text-xs font-bold text-slate-900">
                    {user.level}
                  </div>
                </div>
              </button>

              <button
                onClick={() => signOut()}
                className="bg-red-500/20 hover:bg-red-500/30 text-red-400 px-4 py-2 rounded-lg border border-red-500/30 transition-all duration-200 text-sm font-semibold"
              >
                Exit
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="relative z-10 max-w-screen-2xl mx-auto px-4 lg:px-8 py-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left Sidebar - Stats */}
          <div className="lg:col-span-3 space-y-3">
            {/* Player Stats Card */}
            <div className="bg-slate-900/50 backdrop-blur-xl rounded-2xl border border-cyan-500/20 p-4">
              <h3 className="text-lg font-bold mb-4 text-cyan-400">⚡ Stats</h3>

              {/* Level Progress */}
              <div className="mb-6">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-400">Level {user.level}</span>
                  <span className="text-cyan-400">{levelProgress}/{nextLevelXp} XP</span>
                </div>
                <div className="h-3 bg-slate-800 rounded-full overflow-hidden border border-cyan-500/30">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 to-purple-600 transition-all duration-500 relative overflow-hidden"
                    style={{ width: `${(levelProgress / nextLevelXp) * 100}%` }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
                  </div>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg border border-amber-500/20">
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl">🔥</span>
                    <span className="text-sm text-gray-400">Streak</span>
                  </div>
                  <span className="text-xl font-bold text-amber-400">{user.streak}</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg border border-purple-500/20">
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl">⭐</span>
                    <span className="text-sm text-gray-400">Total XP</span>
                  </div>
                  <span className="text-xl font-bold text-purple-400">{user.xp}</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg border border-cyan-500/20">
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl">📚</span>
                    <span className="text-sm text-gray-400">Completed</span>
                  </div>
                  <span className="text-xl font-bold text-cyan-400">{userProgress?.length || 0}/{lessons.length}</span>
                </div>
              </div>
            </div>

            {/* Achievements Preview */}
            <div className="bg-slate-900/50 backdrop-blur-xl rounded-2xl border border-cyan-500/20 p-4">
              <h3 className="text-base font-bold mb-3 text-cyan-400">Achievements</h3>
              <div className="grid grid-cols-3 gap-2">
                {titles.slice(0, 6).map((title, index) => {
                  const isUnlocked = index < userProgress.length;
                  return (
                    <div
                      key={title.name}
                      className={`aspect-square rounded-lg flex items-center justify-center text-2xl ${
                        isUnlocked
                          ? 'bg-gradient-to-br from-amber-500 to-orange-600 shadow-lg shadow-amber-500/50'
                          : 'bg-slate-800/50 opacity-30'
                      }`}
                      title={isUnlocked ? title.name : 'Locked'}
                    >
                      {isUnlocked ? title.icon : '🔒'}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Center - Main Content */}
          <div className="lg:col-span-6 space-y-3">
            {/* Welcome Header */}
            <div className="bg-gradient-to-r from-cyan-500/10 to-purple-500/10 backdrop-blur-xl rounded-2xl border border-cyan-500/20 p-4 text-center">
              <h1 className="text-3xl md:text-4xl font-black mb-2 bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400">
                TRAINING ARENA
              </h1>
              <p className="text-gray-400 text-sm">Master your tactics, dominate the battlefield</p>
            </div>

            {/* Test Your Knowledge Banner */}
            <div
              onClick={() => router.push('/quiz')}
              className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 backdrop-blur-xl rounded-2xl border-2 border-amber-500/30 hover:border-amber-400 p-6 cursor-pointer transition-all duration-300 hover:shadow-lg hover:shadow-amber-500/20 group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-black text-amber-400 mb-2 group-hover:text-amber-300 transition-colors">
                    Test Your Knowledge
                  </h3>
                  <p className="text-gray-400 text-sm">Complete battle lessons and test your Clash Royale skills</p>
                  <div className="mt-2 text-sm text-purple-400">
                    {userProgress?.length || 0} / {lessons.length} Lessons Mastered
                  </div>
                </div>
                <div className="text-5xl group-hover:scale-110 transition-transform">
                  🎯
                </div>
              </div>
            </div>

            {/* Strategy Guides */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white">Strategy Guides</h2>
              </div>

              <div className="space-y-3">
                {/* Deck Picking Helper */}
                <div
                  onClick={() => router.push('/guides/deck-builder')}
                  className="group relative bg-slate-900/50 backdrop-blur-xl rounded-xl border border-purple-500/50 hover:border-purple-400 p-4 cursor-pointer hover:shadow-lg hover:shadow-purple-500/20 hover:scale-[1.02] transition-all duration-300"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="text-2xl">🎴</span>
                        <h3 className="text-lg font-bold text-white">Deck Picking Helper</h3>
                      </div>
                      <p className="text-sm text-gray-400">Learn how to build balanced and powerful decks</p>
                    </div>
                  </div>
                  <div className="px-3 py-1 rounded-full text-xs font-bold bg-purple-500/20 text-purple-400 border border-purple-500/30 inline-block">
                    STRATEGY
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500/0 via-purple-500/5 to-pink-500/0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                </div>

                {/* Kiting Guide */}
                <div
                  onClick={() => router.push('/guides/kiting')}
                  className="group relative bg-slate-900/50 backdrop-blur-xl rounded-xl border border-cyan-500/50 hover:border-cyan-400 p-4 cursor-pointer hover:shadow-lg hover:shadow-cyan-500/20 hover:scale-[1.02] transition-all duration-300"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="text-2xl">🎣</span>
                        <h3 className="text-lg font-bold text-white">Kiting Guide</h3>
                      </div>
                      <p className="text-sm text-gray-400">Master the art of pulling and redirecting troops</p>
                    </div>
                  </div>
                  <div className="px-3 py-1 rounded-full text-xs font-bold bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 inline-block">
                    ADVANCED
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/0 via-cyan-500/5 to-blue-500/0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                </div>

                {/* Resource Management */}
                <div
                  onClick={() => router.push('/guides/resources')}
                  className="group relative bg-slate-900/50 backdrop-blur-xl rounded-xl border border-green-500/50 hover:border-green-400 p-4 cursor-pointer hover:shadow-lg hover:shadow-green-500/20 hover:scale-[1.02] transition-all duration-300"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="text-2xl">💎</span>
                        <h3 className="text-lg font-bold text-white">Resource Management</h3>
                      </div>
                      <p className="text-sm text-gray-400">Optimize your gems, gold, and wild cards usage</p>
                    </div>
                  </div>
                  <div className="px-3 py-1 rounded-full text-xs font-bold bg-green-500/20 text-green-400 border border-green-500/30 inline-block">
                    ESSENTIAL
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-r from-green-500/0 via-green-500/5 to-teal-500/0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                </div>

                {/* Elixir Management */}
                <div
                  onClick={() => router.push('/guides/elixir')}
                  className="group relative bg-slate-900/50 backdrop-blur-xl rounded-xl border border-pink-500/50 hover:border-pink-400 p-4 cursor-pointer hover:shadow-lg hover:shadow-pink-500/20 hover:scale-[1.02] transition-all duration-300"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="text-2xl">⚡</span>
                        <h3 className="text-lg font-bold text-white">Elixir Management</h3>
                      </div>
                      <p className="text-sm text-gray-400">Learn elixir counting and advantage strategies</p>
                    </div>
                  </div>
                  <div className="px-3 py-1 rounded-full text-xs font-bold bg-pink-500/20 text-pink-400 border border-pink-500/30 inline-block">
                    CORE SKILL
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-r from-pink-500/0 via-pink-500/5 to-purple-500/0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar - Activity */}
          <div className="lg:col-span-3 space-y-3">
            {/* Daily Challenges */}
            <div className="bg-slate-900/50 backdrop-blur-xl rounded-2xl border border-cyan-500/20 p-4">
              <h3 className="text-base font-bold mb-3 text-cyan-400">🎯 Daily Quest</h3>
              <div className="space-y-2">
                <div className="p-3 bg-slate-800/50 rounded-lg border border-purple-500/20">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-400">Complete 3 Lessons</span>
                    <span className="text-xs text-purple-400">{Math.min(userProgress?.length || 0, 3)}/3</span>
                  </div>
                  <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                      style={{ width: `${Math.min((userProgress?.length || 0) / 3 * 100, 100)}%` }}
                    ></div>
                  </div>
                </div>

                <div className="p-3 bg-slate-800/50 rounded-lg border border-cyan-500/20">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-400">Maintain Streak</span>
                    <span className="text-xs text-cyan-400">{user.streak > 0 ? '✓' : '✗'}</span>
                  </div>
                  <div className="flex items-center space-x-1 text-xs text-gray-500">
                    <span>🔥</span>
                    <span>{user.streak} days</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-slate-900/50 backdrop-blur-xl rounded-2xl border border-cyan-500/20 p-4">
              <h3 className="text-base font-bold mb-3 text-cyan-400">📊 Leaderboard</h3>
              <div className="space-y-2">
                {leaderboard.length > 0 ? (
                  leaderboard.slice(0, 4).map((player) => {
                    const isCurrentUser = player.id === session?.user?.id;
                    return (
                      <div
                        key={player.rank}
                        className={`flex items-center justify-between p-2 rounded-lg ${
                          isCurrentUser ? 'bg-cyan-500/20 border border-cyan-500/30' : 'bg-slate-800/30'
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <span className={`text-lg ${player.rank === 1 ? 'text-amber-400' : player.rank === 2 ? 'text-gray-400' : player.rank === 3 ? 'text-orange-400' : 'text-gray-600'}`}>
                            #{player.rank}
                          </span>
                          <span className="text-sm text-gray-300">{player.name}</span>
                        </div>
                        <span className="text-xs text-purple-400">{player.xp} XP</span>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center text-gray-500 text-sm py-2">
                    Loading leaderboard...
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-shimmer {
          animation: shimmer 2s infinite;
        }
      `}</style>
    </div>
  );
}
