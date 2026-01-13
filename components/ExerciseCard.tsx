'use client';

import { useState, useEffect } from 'react';
import { Exercise } from '@/types';

interface ExerciseCardProps {
  exercise: Exercise;
  onAnswer: (isCorrect: boolean) => void;
  exerciseNumber: number;
  totalExercises: number;
}

export default function ExerciseCard({
  exercise,
  onAnswer,
  exerciseNumber,
  totalExercises
}: ExerciseCardProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [hasAnswered, setHasAnswered] = useState(false);

  // Reset state when exercise changes
  useEffect(() => {
    setSelectedAnswer(null);
    setShowExplanation(false);
    setHasAnswered(false);
  }, [exercise.id]);

  const handleSubmit = () => {
    if (!selectedAnswer) return;

    const isCorrect = selectedAnswer === exercise.correctAnswer;
    setHasAnswered(true);
    setShowExplanation(true);

    setTimeout(() => {
      onAnswer(isCorrect);
    }, 1200);
  };

  const isCorrect = selectedAnswer === exercise.correctAnswer;

  return (
    <div className="bg-slate-900/50 backdrop-blur-xl rounded-2xl shadow-2xl border border-cyan-500/20 p-6 sm:p-8 animate-fadeIn">
      {/* Question */}
      <div className="mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4 leading-tight">
          {exercise.question}
        </h2>
        {exercise.description && (
          <p className="text-gray-400 text-base sm:text-lg">{exercise.description}</p>
        )}
      </div>

      {/* Placeholder for image/video */}
      {exercise.imageUrl && (
        <div className="mb-6 bg-slate-800/50 rounded-xl p-8 text-center border border-cyan-500/20">
          <div className="text-cyan-400 text-sm">
            📸 Image: {exercise.imageUrl}
          </div>
        </div>
      )}

      {exercise.videoUrl && (
        <div className="mb-6 bg-slate-800/50 rounded-xl p-8 text-center border border-purple-500/20">
          <div className="text-purple-400 text-sm">
            🎥 Video: {exercise.videoUrl}
          </div>
        </div>
      )}

      {/* Options */}
      {exercise.type === 'multiple-choice' && exercise.options && (
        <div className="space-y-3 mb-8">
          {exercise.options.map((option) => {
            const isSelected = selectedAnswer === option.id;
            const isCorrectAnswer = option.id === exercise.correctAnswer;

            let buttonClass = 'bg-slate-800/50 border-2 border-slate-700 hover:border-cyan-500 hover:bg-slate-800';

            if (hasAnswered) {
              if (isCorrectAnswer) {
                buttonClass = 'bg-green-500/20 border-2 border-green-500 shadow-lg shadow-green-500/20';
              } else if (isSelected && !isCorrectAnswer) {
                buttonClass = 'bg-red-500/20 border-2 border-red-500 shadow-lg shadow-red-500/20';
              } else {
                buttonClass = 'bg-slate-800/30 border-2 border-slate-700/50 opacity-50';
              }
            } else if (isSelected) {
              buttonClass = 'bg-cyan-500/20 border-2 border-cyan-500 shadow-lg shadow-cyan-500/20';
            }

            return (
              <button
                key={option.id}
                onClick={() => !hasAnswered && setSelectedAnswer(option.id)}
                disabled={hasAnswered}
                className={`
                  w-full p-4 sm:p-5 rounded-xl text-left transition-all duration-200
                  ${buttonClass}
                  ${!hasAnswered && 'hover:scale-[1.02]'}
                  ${hasAnswered && 'cursor-not-allowed'}
                  font-medium text-white group
                `}
              >
                <div className="flex items-center">
                  <div className={`
                    w-8 h-8 rounded-full border-2 flex items-center justify-center mr-4 flex-shrink-0
                    ${isSelected && !hasAnswered ? 'border-cyan-500 bg-cyan-500' : 'border-gray-500 group-hover:border-cyan-400'}
                    ${hasAnswered && isCorrectAnswer && 'border-green-500 bg-green-500'}
                    ${hasAnswered && isSelected && !isCorrectAnswer && 'border-red-500 bg-red-500'}
                  `}>
                    {isSelected && !hasAnswered && (
                      <div className="w-3 h-3 bg-white rounded-full" />
                    )}
                    {hasAnswered && isCorrectAnswer && (
                      <span className="text-white text-lg">✓</span>
                    )}
                    {hasAnswered && isSelected && !isCorrectAnswer && (
                      <span className="text-white text-lg">✗</span>
                    )}
                  </div>
                  <span className="text-base sm:text-lg">{option.text}</span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Explanation */}
      {showExplanation && (
        <div className={`
          mb-6 p-6 rounded-xl border-2 backdrop-blur-xl
          ${isCorrect ? 'bg-green-500/10 border-green-500/50' : 'bg-red-500/10 border-red-500/50'}
        `}>
          <div className="flex items-start space-x-3">
            <div className="text-4xl flex-shrink-0">
              {isCorrect ? '🎉' : '💡'}
            </div>
            <div className="flex-1">
              <h3 className={`font-bold text-xl mb-2 ${isCorrect ? 'text-green-400' : 'text-red-400'}`}>
                {isCorrect ? 'Victory!' : 'Not quite!'}
              </h3>
              <p className="text-gray-300 leading-relaxed">{exercise.explanation}</p>
            </div>
          </div>
        </div>
      )}

      {/* Submit button */}
      {!hasAnswered && (
        <button
          onClick={handleSubmit}
          disabled={!selectedAnswer}
          className={`
            w-full py-4 sm:py-5 rounded-xl font-bold text-white text-lg transition-all duration-200
            ${selectedAnswer
              ? 'bg-gradient-to-r from-cyan-500 to-purple-600 hover:shadow-lg hover:shadow-cyan-500/50 hover:scale-[1.02]'
              : 'bg-slate-700 cursor-not-allowed opacity-50'
            }
          `}
        >
          {selectedAnswer ? 'Submit Answer ⚔️' : 'Select an answer to continue'}
        </button>
      )}

      {hasAnswered && (
        <div className="text-center">
          <div className="inline-flex items-center space-x-2 text-cyan-400 animate-pulse">
            <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce"></div>
            <span className="font-semibold">Proceeding to next challenge...</span>
            <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
