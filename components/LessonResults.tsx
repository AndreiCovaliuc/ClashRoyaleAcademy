'use client';

import { useRouter } from 'next/navigation';

interface LessonResultsProps {
  score: number;
  totalQuestions: number;
  xpEarned: number;
  lessonTitle: string;
}

export default function LessonResults({
  score,
  totalQuestions,
  xpEarned,
  lessonTitle
}: LessonResultsProps) {
  const router = useRouter();
  const percentage = Math.round((score / totalQuestions) * 100);

  const getMessage = () => {
    if (percentage === 100) return { text: 'LEGENDARY!', emoji: '🏆', color: 'text-amber-400' };
    if (percentage >= 80) return { text: 'EPIC VICTORY!', emoji: '⚔️', color: 'text-purple-400' };
    if (percentage >= 60) return { text: 'WELL DONE!', emoji: '⭐', color: 'text-cyan-400' };
    return { text: 'KEEP TRAINING!', emoji: '💪', color: 'text-orange-400' };
  };

  const message = getMessage();

  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-hidden relative flex items-center justify-center p-4">
      {/* Animated Background */}
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-cyan-900/20 via-slate-950 to-purple-900/20"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMzLjMxNCAwIDYgMi42ODYgNiA2cy0yLjY4NiA2LTYgNi02LTIuNjg2LTYtNiAyLjY4Ni02IDYtNnoiIHN0cm9rZT0iIzA4OTFiMiIgc3Ryb2tlLW9wYWNpdHk9Ii4xIi8+PC9nPjwvc3ZnPg==')] opacity-30"></div>
      </div>

      {/* Results Card */}
      <div className="relative z-10 bg-slate-900/50 backdrop-blur-xl rounded-3xl shadow-2xl border border-cyan-500/30 p-8 sm:p-12 max-w-3xl w-full">
        {/* Trophy/Medal */}
        <div className="text-center mb-8">
          <div className="text-8xl sm:text-9xl mb-6 animate-bounce inline-block">
            {message.emoji}
          </div>

          {/* Message */}
          <h1 className={`text-4xl sm:text-6xl font-black mb-4 ${message.color}`}>
            {message.text}
          </h1>

          <h2 className="text-xl sm:text-2xl text-gray-300 mb-2">
            Lesson Complete
          </h2>
          <p className="text-cyan-400 font-bold text-lg">{lessonTitle}</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-10">
          <div className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 backdrop-blur-xl rounded-2xl p-6 border border-cyan-500/30">
            <div className="text-4xl mb-3">📊</div>
            <div className={`text-4xl sm:text-5xl font-bold mb-1 ${message.color}`}>{percentage}%</div>
            <div className="text-sm text-gray-400 uppercase tracking-wide">Score</div>
          </div>

          <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 backdrop-blur-xl rounded-2xl p-6 border border-green-500/30">
            <div className="text-4xl mb-3">✅</div>
            <div className="text-4xl sm:text-5xl font-bold text-green-400 mb-1">{score}<span className="text-2xl text-gray-500">/{totalQuestions}</span></div>
            <div className="text-sm text-gray-400 uppercase tracking-wide">Correct</div>
          </div>

          <div className="bg-gradient-to-br from-amber-500/10 to-yellow-500/10 backdrop-blur-xl rounded-2xl p-6 border border-amber-500/30">
            <div className="text-4xl mb-3">⭐</div>
            <div className="text-4xl sm:text-5xl font-bold text-amber-400 mb-1">+{xpEarned}</div>
            <div className="text-sm text-gray-400 uppercase tracking-wide">XP Earned</div>
          </div>
        </div>

        {/* Progress message */}
        {percentage >= 60 && (
          <div className="bg-purple-500/10 border-2 border-purple-500/50 rounded-xl p-4 mb-8 backdrop-blur-xl">
            <div className="flex items-center justify-center space-x-3">
              <span className="text-3xl">🎉</span>
              <p className="text-purple-300 font-semibold text-center">
                New lessons unlocked! Continue your training!
              </p>
              <span className="text-3xl">🎉</span>
            </div>
          </div>
        )}

        {/* Performance breakdown */}
        <div className="bg-slate-800/50 rounded-xl p-6 mb-8 border border-slate-700">
          <h3 className="text-lg font-bold text-white mb-4">Battle Summary</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Questions Answered</span>
              <span className="text-white font-bold">{totalQuestions}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Accuracy</span>
              <span className={`font-bold ${percentage >= 80 ? 'text-green-400' : percentage >= 60 ? 'text-yellow-400' : 'text-orange-400'}`}>
                {percentage}%
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">XP Reward</span>
              <span className="text-amber-400 font-bold">+{xpEarned} XP</span>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={() => router.push('/')}
            className="flex-1 bg-gradient-to-r from-cyan-500 to-purple-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:shadow-lg hover:shadow-cyan-500/50 transition-all duration-200 hover:scale-[1.02]"
          >
            Return to Arena ⚔️
          </button>

          {percentage < 100 && (
            <button
              onClick={() => router.refresh()}
              className="flex-1 bg-slate-800 hover:bg-slate-700 border-2 border-slate-600 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all duration-200 hover:scale-[1.02]"
            >
              Retry Battle 🔄
            </button>
          )}
        </div>

        {/* Motivational quote */}
        <div className="mt-8 text-center">
          <div className="inline-block bg-gradient-to-r from-cyan-500/10 to-purple-500/10 rounded-xl px-6 py-3 border border-cyan-500/20">
            <p className="text-sm text-gray-400 italic">
              &quot;Victory comes to those who persevere!&quot;
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
