import { User } from '@/types';

export const calculateLevel = (xp: number): number => {
  // Simple level formula: level = floor(xp / 100) + 1
  return Math.floor(xp / 100) + 1;
};

export const xpToNextLevel = (currentXp: number): number => {
  const currentLevel = calculateLevel(currentXp);
  const nextLevelXp = currentLevel * 100;
  return nextLevelXp - currentXp;
};

export const xpProgressInCurrentLevel = (currentXp: number): number => {
  const levelBaseXp = (calculateLevel(currentXp) - 1) * 100;
  return currentXp - levelBaseXp;
};

export const updateUserProgress = (
  user: User,
  lessonId: string,
  xpEarned: number
): User => {
  const completedLessons = user.completedLessons.includes(lessonId)
    ? user.completedLessons
    : [...user.completedLessons, lessonId];

  const newXp = user.xp + xpEarned;

  return {
    ...user,
    xp: newXp,
    level: calculateLevel(newXp),
    completedLessons,
  };
};

export const getStreakColor = (streak: number): string => {
  if (streak >= 30) return 'text-purple-500';
  if (streak >= 14) return 'text-orange-500';
  if (streak >= 7) return 'text-yellow-500';
  return 'text-green-500';
};
