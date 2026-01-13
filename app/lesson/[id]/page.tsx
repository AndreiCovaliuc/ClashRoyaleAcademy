'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import ExerciseCard from '@/components/ExerciseCard';
import LessonResults from '@/components/LessonResults';
import { lessons } from '@/data/lessons';

export default function LessonPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session, status } = useSession();
  const lessonId = params.id as string;

  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [isComplete, setIsComplete] = useState(false);

  const lesson = lessons.find((l) => l.id === lessonId);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
  }, [status, router]);

  if (!lesson) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="bg-slate-900/50 backdrop-blur-xl rounded-2xl shadow-2xl p-12 text-center border border-red-500/50">
          <div className="text-6xl mb-4">⚠️</div>
          <h1 className="text-3xl font-bold text-white mb-4">Lesson Not Found</h1>
          <button
            onClick={() => router.push('/')}
            className="bg-cyan-500 hover:bg-cyan-600 text-white px-8 py-3 rounded-xl font-bold hover:shadow-lg hover:shadow-cyan-500/50 transition-all duration-200"
          >
            Return to Arena
          </button>
        </div>
      </div>
    );
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="text-2xl font-bold text-cyan-400">Preparing Battle...</div>
        </div>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    return null;
  }

  const handleAnswer = async (isCorrect: boolean) => {
    if (isCorrect) {
      setScore(score + 1);
    }

    const nextIndex = currentExerciseIndex + 1;

    if (nextIndex >= lesson.exercises.length) {
      try {
        const response = await fetch('/api/progress', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            lessonId,
            score: score + (isCorrect ? 1 : 0),
            totalQuestions: lesson.exercises.length,
            xpEarned: lesson.xpReward,
          }),
        });

        if (response.ok) {
          setIsComplete(true);
        } else {
          console.error('Failed to save progress');
          setIsComplete(true);
        }
      } catch (error) {
        console.error('Error saving progress:', error);
        setIsComplete(true);
      }
    } else {
      setCurrentExerciseIndex(nextIndex);
    }
  };

  if (isComplete) {
    return (
      <LessonResults
        score={score}
        totalQuestions={lesson.exercises.length}
        xpEarned={lesson.xpReward}
        lessonTitle={lesson.title}
      />
    );
  }

  const currentExercise = lesson.exercises[currentExerciseIndex];
  const progressPercentage = ((currentExerciseIndex + 1) / lesson.exercises.length) * 100;

  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-hidden relative">
      {/* Animated Background */}
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-900/20 via-slate-950 to-purple-900/20"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMzLjMxNCAwIDYgMi42ODYgNiA2cy0yLjY4NiA2LTYgNi02LTIuNjg2LTYtNiAyLjY4Ni02IDYtNnoiIHN0cm9rZT0iIzA4OTFiMiIgc3Ryb2tlLW9wYWNpdHk9Ii4xIi8+PC9nPjwvc3ZnPg==')] opacity-20"></div>
      </div>

      {/* Top Header */}
      <div className="relative z-10 border-b border-cyan-500/20 bg-slate-900/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => router.push('/')}
              className="flex items-center space-x-2 text-gray-400 hover:text-cyan-400 transition-colors"
            >
              <span className="text-2xl">←</span>
              <span className="font-semibold">Exit Battle</span>
            </button>

            <div className="flex items-center space-x-4">
              <div className="hidden sm:flex items-center space-x-2 text-sm">
                <span className="text-gray-400">Question</span>
                <span className="text-cyan-400 font-bold">{currentExerciseIndex + 1}</span>
                <span className="text-gray-600">/</span>
                <span className="text-gray-400">{lesson.exercises.length}</span>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-4">
            <div className="h-2 bg-slate-800 rounded-full overflow-hidden border border-cyan-500/30">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 transition-all duration-500 relative overflow-hidden"
                style={{ width: `${progressPercentage}%` }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lesson Info Banner */}
      <div className="relative z-10 bg-gradient-to-r from-cyan-500/10 to-purple-500/10 backdrop-blur-xl border-b border-cyan-500/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="mb-2">
                <h1 className="text-2xl sm:text-3xl font-black text-white">{lesson.title}</h1>
              </div>
              <p className="text-gray-400 text-sm sm:text-base">{lesson.description}</p>
            </div>
            <div className="flex items-center space-x-2 bg-amber-500/20 px-4 py-2 rounded-full border border-amber-500/30">
              <span className="text-2xl">⭐</span>
              <span className="text-xl font-bold text-amber-400">{lesson.xpReward} XP</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Exercise Area */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ExerciseCard
          exercise={currentExercise}
          onAnswer={handleAnswer}
          exerciseNumber={currentExerciseIndex + 1}
          totalExercises={lesson.exercises.length}
        />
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
