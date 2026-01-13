export interface User {
  id: string;
  username: string;
  xp: number;
  level: number;
  streak: number;
  completedLessons: string[];
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  xpReward: number;
  exercises: Exercise[];
  order: number;
  locked: boolean;
  prerequisite?: string;
}

export interface Exercise {
  id: string;
  type: 'multiple-choice' | 'drag-drop' | 'scenario';
  question: string;
  description?: string;
  imageUrl?: string;
  videoUrl?: string;
  options?: Option[];
  correctAnswer: string | string[];
  explanation: string;
}

export interface Option {
  id: string;
  text: string;
  image?: string;
}

export interface UserProgress {
  lessonId: string;
  completed: boolean;
  score: number;
  attempts: number;
}
