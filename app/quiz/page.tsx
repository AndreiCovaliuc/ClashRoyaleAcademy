'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import BackButton from '@/components/BackButton';
import { lessons } from '@/data/lessons';

interface QuizOption {
  id: string;
  text: string;
}

interface QuizQuestion {
  id: string;
  question: string;
  options: QuizOption[];
  correctAnswer: string;
  explanation: string;
}

const quizQuestions: QuizQuestion[] = [
  {
    id: 'q1',
    question: 'What is the maximum elixir you can have at one time?',
    options: [
      { id: 'a', text: '8' },
      { id: 'b', text: '10' },
      { id: 'c', text: '12' },
      { id: 'd', text: '15' }
    ],
    correctAnswer: 'b',
    explanation: 'You can have a maximum of 10 elixir at any time.'
  },
  {
    id: 'q2',
    question: 'Which card costs the most elixir?',
    options: [
      { id: 'a', text: 'Three Musketeers (9 elixir)' },
      { id: 'b', text: 'Golem (8 elixir)' },
      { id: 'c', text: 'Mega Knight (7 elixir)' },
      { id: 'd', text: 'P.E.K.K.A (7 elixir)' }
    ],
    correctAnswer: 'a',
    explanation: 'Three Musketeers costs 9 elixir, making it the most expensive card.'
  },
  {
    id: 'q3',
    question: 'What does "cycling" mean in Clash Royale?',
    options: [
      { id: 'a', text: 'Playing cards in a circle pattern' },
      { id: 'b', text: 'Playing cheap cards to get back to a specific card faster' },
      { id: 'c', text: 'Rotating between lanes' },
      { id: 'd', text: 'Using the same card multiple times' }
    ],
    correctAnswer: 'b',
    explanation: 'Cycling means playing cheap cards to quickly get through your deck.'
  },
  {
    id: 'q4',
    question: 'Which rarity comes after Legendary?',
    options: [
      { id: 'a', text: 'Mythic' },
      { id: 'b', text: 'Champion' },
      { id: 'c', text: 'Ultimate' },
      { id: 'd', text: 'There is no rarity after Legendary' }
    ],
    correctAnswer: 'b',
    explanation: 'Champion is the rarest card rarity, introduced after Legendary.'
  },
  {
    id: 'q5',
    question: 'What is a "positive elixir trade"?',
    options: [
      { id: 'a', text: 'Spending more elixir than your opponent' },
      { id: 'b', text: 'Defending or countering using less elixir than the opponent spent' },
      { id: 'c', text: 'Having more elixir in your bar' },
      { id: 'd', text: 'Playing expensive cards' }
    ],
    correctAnswer: 'b',
    explanation: 'A positive elixir trade means spending less elixir than your opponent to counter their play.'
  }
];

export default function QuizPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);
  const [quizComplete, setQuizComplete] = useState(false);
  const [answers, setAnswers] = useState<{ [key: string]: string }>({});
  const [userProgress, setUserProgress] = useState<string[]>([]);
  const [showQuiz, setShowQuiz] = useState(false);

  useEffect(() => {
    const fetchProgress = async () => {
      if (session?.user) {
        try {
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
        }
      }
    };

    fetchProgress();
  }, [session]);

  const question = quizQuestions[currentQuestion];
  const isCorrect = selectedAnswer === question.correctAnswer;
  const totalQuestions = quizQuestions.length;
  const progress = ((currentQuestion + 1) / totalQuestions) * 100;

  const lessonsWithLockStatus = lessons.map((lesson) => {
    if (!lesson.prerequisite) {
      return { ...lesson, locked: false };
    }
    const prerequisiteCompleted = userProgress?.includes(lesson.prerequisite) ?? false;
    return { ...lesson, locked: !prerequisiteCompleted };
  });

  const handleLessonClick = (lesson: any) => {
    if (lesson.locked) return;
    router.push(`/lesson/${lesson.id}`);
  };

  const handleSelectAnswer = (optionId: string) => {
    if (!showExplanation) {
      setSelectedAnswer(optionId);
    }
  };

  const handleSubmit = () => {
    if (selectedAnswer) {
      setShowExplanation(true);
      if (isCorrect) {
        setScore(score + 1);
      }
      setAnswers({ ...answers, [question.id]: selectedAnswer });
    }
  };

  const handleNext = () => {
    if (currentQuestion < quizQuestions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer('');
      setShowExplanation(false);
    } else {
      setQuizComplete(true);
    }
  };

  const handleRestart = () => {
    setCurrentQuestion(0);
    setSelectedAnswer('');
    setShowExplanation(false);
    setScore(0);
    setQuizComplete(false);
    setAnswers({});
    setShowQuiz(false);
  };

  // Landing page with lessons and quiz option
  if (!showQuiz) {
    return (
      <div className="min-h-screen bg-slate-950 text-white overflow-hidden relative">
        {/* Animated Background */}
        <div className="fixed inset-0 z-0">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-cyan-900/20 via-slate-950 to-purple-900/20"></div>
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMzLjMxNCAwIDYgMi42ODYgNiA2cy0yLjY4NiA2LTYgNi02LTIuNjg2LTYtNiAyLjY4Ni02IDYtNnoiIHN0cm9rZT0iIzA4OTFiMiIgc3Ryb2tlLW9wYWNpdHk9Ii4xIi8+PC9nPjwvc3ZnPg==')] opacity-30"></div>
        </div>

        <div className="relative z-10">
          <div className="border-b border-cyan-500/20 bg-slate-900/50 backdrop-blur-xl">
            <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
              <BackButton />
            </div>
          </div>

          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header */}
            <div className="bg-gradient-to-r from-cyan-500/10 to-purple-500/10 backdrop-blur-xl rounded-2xl border border-cyan-500/20 p-6 text-center mb-8">
              <h1 className="text-3xl md:text-4xl font-black mb-2 bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400">
                TEST YOUR KNOWLEDGE
              </h1>
              <p className="text-gray-400 text-sm">Complete lessons and test your skills with quizzes</p>
            </div>

            {/* Quick Quiz Banner */}
            <div
              onClick={() => setShowQuiz(true)}
              className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 backdrop-blur-xl rounded-2xl border-2 border-amber-500/30 hover:border-amber-400 p-6 cursor-pointer transition-all duration-300 hover:shadow-lg hover:shadow-amber-500/20 group mb-8"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-black text-amber-400 mb-1 group-hover:text-amber-300 transition-colors">
                    Quick Quiz
                  </h3>
                  <p className="text-gray-400 text-sm">Test your Clash Royale knowledge with {totalQuestions} questions</p>
                </div>
                <div className="text-5xl group-hover:scale-110 transition-transform">
                  🎯
                </div>
              </div>
            </div>

            {/* Battle Lessons Section */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-white">Battle Lessons</h2>
                <div className="text-sm text-gray-500">
                  {userProgress?.length || 0} / {lessons.length} Mastered
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {lessonsWithLockStatus.map((lesson) => (
                  <div
                    key={lesson.id}
                    onClick={() => handleLessonClick(lesson)}
                    className={`group relative bg-slate-900/50 backdrop-blur-xl rounded-xl border overflow-hidden transition-all duration-300 ${
                      lesson.locked
                        ? 'border-slate-700/50 opacity-60 cursor-not-allowed'
                        : userProgress?.includes(lesson.id)
                        ? 'border-green-500/50 hover:border-green-400 cursor-pointer hover:shadow-lg hover:shadow-green-500/20 hover:scale-[1.02]'
                        : 'border-cyan-500/50 hover:border-cyan-400 cursor-pointer hover:shadow-lg hover:shadow-cyan-500/20 hover:scale-[1.02]'
                    }`}
                  >
                    {/* Lesson Content */}
                    <div className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <span className="text-2xl">⚔️</span>
                            <h3 className="text-lg font-bold text-white">{lesson.title}</h3>
                          </div>
                          <p className="text-sm text-gray-400 mb-4">{lesson.description}</p>
                        </div>
                        {lesson.locked && <span className="text-3xl">🔒</span>}
                        {userProgress?.includes(lesson.id) && <span className="text-3xl">✅</span>}
                      </div>

                      <div className="flex items-center justify-between">
                        <div className={`px-3 py-1 rounded-full text-xs font-bold ${
                          lesson.difficulty === 'beginner' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                          lesson.difficulty === 'intermediate' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
                          'bg-red-500/20 text-red-400 border border-red-500/30'
                        }`}>
                          {lesson.difficulty.toUpperCase()}
                        </div>
                        <div className="flex items-center space-x-1 bg-amber-500/20 px-3 py-1 rounded-full border border-amber-500/30">
                          <span>⭐</span>
                          <span className="font-bold text-amber-400">{lesson.xpReward}</span>
                        </div>
                      </div>
                    </div>

                    {/* Hover Effect */}
                    {!lesson.locked && (
                      <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/0 via-cyan-500/5 to-purple-500/0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (quizComplete) {
    const percentage = (score / totalQuestions) * 100;
    return (
      <div className="min-h-screen bg-slate-950 text-white overflow-hidden relative">
        {/* Animated Background */}
        <div className="fixed inset-0 z-0">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-900/20 via-slate-950 to-purple-900/20"></div>
        </div>

        <div className="relative z-10">
          <div className="border-b border-cyan-500/20 bg-slate-900/50 backdrop-blur-xl">
            <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
              <BackButton />
            </div>
          </div>

          <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="bg-slate-900/50 backdrop-blur-xl rounded-2xl border-2 border-cyan-500/30 p-8 text-center">
              <div className="text-6xl mb-4">
                {percentage >= 80 ? '🏆' : percentage >= 60 ? '🎯' : '📚'}
              </div>
              <h1 className="text-4xl font-black text-white mb-4">Quiz Complete!</h1>
              <div className="text-6xl font-black mb-6 bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-purple-500">
                {score}/{totalQuestions}
              </div>
              <p className="text-xl text-gray-300 mb-2">
                {percentage}% Correct
              </p>
              <p className="text-gray-400 mb-8">
                {percentage >= 80 ? 'Excellent work! You\'re a Clash Royale expert!' :
                 percentage >= 60 ? 'Good job! Keep learning to improve further.' :
                 'Keep practicing! Review the lessons to improve your score.'}
              </p>

              <div className="flex gap-4 justify-center">
                <button
                  onClick={handleRestart}
                  className="bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-600 hover:to-purple-700 text-white px-8 py-3 rounded-xl font-bold transition-all duration-200"
                >
                  Retake Quiz
                </button>
                <button
                  onClick={() => router.push('/')}
                  className="bg-slate-700 hover:bg-slate-600 text-white px-8 py-3 rounded-xl font-bold transition-all duration-200"
                >
                  Back to Dashboard
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-hidden relative">
      {/* Animated Background */}
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-900/20 via-slate-950 to-purple-900/20"></div>
      </div>

      <div className="relative z-10">
        {/* Top Navigation */}
        <div className="border-b border-cyan-500/20 bg-slate-900/50 backdrop-blur-xl">
          <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <BackButton />
          </div>
        </div>

        {/* Quiz Content */}
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-400">Question {currentQuestion + 1} of {totalQuestions}</span>
              <span className="text-sm text-cyan-400">{Math.round(progress)}%</span>
            </div>
            <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-purple-600 transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>

          {/* Question Card */}
          <div className="bg-slate-900/50 backdrop-blur-xl rounded-2xl border-2 border-slate-700 p-6 sm:p-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-6">
              {question.question}
            </h2>

            {/* Options */}
            <div className="space-y-3 mb-6">
              {question.options.map((option) => (
                <button
                  key={option.id}
                  onClick={() => handleSelectAnswer(option.id)}
                  disabled={showExplanation}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 ${
                    selectedAnswer === option.id
                      ? showExplanation
                        ? option.id === question.correctAnswer
                          ? 'bg-green-500/20 border-green-500 text-white'
                          : 'bg-red-500/20 border-red-500 text-white'
                        : 'bg-cyan-500/20 border-cyan-500 text-white'
                      : 'bg-slate-800/50 border-slate-600 hover:border-cyan-500 text-gray-300'
                  } ${showExplanation && option.id === question.correctAnswer && selectedAnswer !== option.id ? 'bg-green-500/10 border-green-500' : ''}`}
                >
                  <div className="flex items-center">
                    <span className="font-bold mr-3">{option.id.toUpperCase()}.</span>
                    <span>{option.text}</span>
                  </div>
                </button>
              ))}
            </div>

            {/* Explanation */}
            {showExplanation && (
              <div className={`p-4 rounded-xl mb-6 ${isCorrect ? 'bg-green-500/10 border border-green-500/30' : 'bg-red-500/10 border border-red-500/30'}`}>
                <div className="flex items-center mb-2">
                  <span className="text-2xl mr-2">{isCorrect ? '✅' : '❌'}</span>
                  <span className="font-bold text-lg">
                    {isCorrect ? 'Correct!' : 'Incorrect'}
                  </span>
                </div>
                <p className="text-gray-300">{question.explanation}</p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-end">
              {!showExplanation ? (
                <button
                  onClick={handleSubmit}
                  disabled={!selectedAnswer}
                  className="bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-3 rounded-xl font-bold transition-all duration-200"
                >
                  Submit Answer
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  className="bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-600 hover:to-purple-700 text-white px-8 py-3 rounded-xl font-bold transition-all duration-200"
                >
                  {currentQuestion < quizQuestions.length - 1 ? 'Next Question' : 'Finish Quiz'}
                </button>
              )}
            </div>
          </div>

          {/* Score Display */}
          <div className="mt-6 text-center">
            <p className="text-gray-400">
              Current Score: <span className="text-cyan-400 font-bold">{score}/{currentQuestion + (showExplanation ? 1 : 0)}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
