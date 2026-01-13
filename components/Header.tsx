'use client';

import { User } from '@/types';
import { xpToNextLevel, xpProgressInCurrentLevel, getStreakColor } from '@/lib/progressUtils';
import { signOut } from 'next-auth/react';
import NotificationBell from './NotificationBell';

interface HeaderProps {
  user: User;
}

export default function Header({ user }: HeaderProps) {
  const xpInLevel = xpProgressInCurrentLevel(user.xp);
  const xpNeeded = xpToNextLevel(user.xp);
  const progressPercentage = (xpInLevel / 100) * 100;

  return (
    <header className="bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-2xl font-bold">Clash Royale Academy</h1>
          </div>

          <div className="flex items-center space-x-6">
            {/* Streak */}
            <div className="flex items-center space-x-2">
              <span className="text-2xl">🔥</span>
              <div>
                <div className={`text-xl font-bold ${getStreakColor(user.streak)}`}>
                  {user.streak}
                </div>
                <div className="text-xs opacity-75">day streak</div>
              </div>
            </div>

            {/* XP */}
            <div className="flex items-center space-x-2">
              <span className="text-2xl">⭐</span>
              <div>
                <div className="text-xl font-bold">{user.xp}</div>
                <div className="text-xs opacity-75">total XP</div>
              </div>
            </div>

            {/* Level */}
            <div className="flex items-center space-x-3">
              <div className="relative">
                <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center border-4 border-white/40">
                  <span className="text-2xl font-bold">{user.level}</span>
                </div>
                <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 bg-yellow-400 text-yellow-900 text-xs px-2 py-0.5 rounded-full font-semibold">
                  LVL
                </div>
              </div>
              <div className="hidden md:block">
                <div className="text-sm font-semibold">{user.username}</div>
                <div className="w-32 bg-white/30 rounded-full h-2 mt-1">
                  <div
                    className="bg-yellow-400 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${progressPercentage}%` }}
                  />
                </div>
                <div className="text-xs opacity-75 mt-0.5">{xpNeeded} XP to level {user.level + 1}</div>
              </div>
            </div>

            {/* Notifications */}
            <NotificationBell />

            {/* Sign Out Button */}
            <button
              onClick={() => signOut()}
              className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-all duration-200 text-sm font-semibold"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
