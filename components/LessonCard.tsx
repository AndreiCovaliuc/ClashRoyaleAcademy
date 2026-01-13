'use client';

import { Lesson } from '@/types';

interface LessonCardProps {
  lesson: Lesson;
  isCompleted: boolean;
  onClick: () => void;
}

const difficultyColors = {
  beginner: 'bg-green-500',
  intermediate: 'bg-yellow-500',
  advanced: 'bg-red-500',
};

const difficultyBorders = {
  beginner: 'border-green-500',
  intermediate: 'border-yellow-500',
  advanced: 'border-red-500',
};

export default function LessonCard({ lesson, isCompleted, onClick }: LessonCardProps) {
  const { title, description, difficulty, xpReward, locked } = lesson;

  return (
    <div className="relative">
      {/* Connector line to next lesson */}
      {lesson.order < 5 && (
        <div className="absolute left-1/2 top-full w-1 h-8 bg-gray-300 transform -translate-x-1/2 z-0" />
      )}

      <button
        onClick={onClick}
        disabled={locked}
        className={`
          w-full max-w-sm mx-auto p-6 rounded-2xl shadow-lg transition-all duration-300 relative z-10
          ${locked
            ? 'bg-gray-300 cursor-not-allowed opacity-60'
            : isCompleted
            ? 'bg-gradient-to-br from-green-400 to-emerald-500 hover:shadow-2xl hover:scale-105'
            : 'bg-gradient-to-br from-blue-500 to-purple-600 hover:shadow-2xl hover:scale-105 animate-pulse-slow'
          }
          ${!locked && 'transform hover:-translate-y-1'}
        `}
      >
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3 className="text-xl font-bold text-white mb-1">{title}</h3>
            <p className="text-sm text-white/90">{description}</p>
          </div>
          {locked && (
            <div className="ml-3 text-3xl">🔒</div>
          )}
          {isCompleted && (
            <div className="ml-3 text-3xl">✅</div>
          )}
        </div>

        <div className="flex items-center justify-between mt-4">
          <div className={`
            px-3 py-1 rounded-full text-xs font-semibold uppercase
            ${locked ? 'bg-gray-400 text-gray-700' : 'bg-white text-gray-800'}
          `}>
            {difficulty}
          </div>
          <div className={`
            flex items-center space-x-1 px-3 py-1 rounded-full
            ${locked ? 'bg-gray-400' : 'bg-yellow-400'}
          `}>
            <span className="text-lg">⭐</span>
            <span className="font-bold text-gray-800">{xpReward} XP</span>
          </div>
        </div>

        {!locked && !isCompleted && (
          <div className="mt-3 text-center">
            <span className="inline-block bg-white/20 text-white text-sm px-4 py-1 rounded-full font-semibold">
              Start Lesson →
            </span>
          </div>
        )}

        {isCompleted && (
          <div className="mt-3 text-center">
            <span className="inline-block bg-white/20 text-white text-sm px-4 py-1 rounded-full font-semibold">
              Review Lesson
            </span>
          </div>
        )}
      </button>
    </div>
  );
}
