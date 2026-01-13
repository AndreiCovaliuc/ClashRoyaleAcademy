import { Lesson } from '@/types';

export const lessons: Lesson[] = [
  {
    id: '1',
    title: 'Elixir Management Basics',
    description: 'Learn how to manage your elixir efficiently and gain an advantage over your opponent',
    difficulty: 'beginner',
    xpReward: 50,
    order: 1,
    locked: false,
    exercises: [
      {
        id: '1-1',
        type: 'multiple-choice',
        question: 'What is the maximum elixir you can have at one time?',
        description: 'Understanding your elixir capacity is the first step to mastering elixir management.',
        options: [
          { id: 'a', text: '8' },
          { id: 'b', text: '10' },
          { id: 'c', text: '12' },
          { id: 'd', text: '15' }
        ],
        correctAnswer: 'b',
        explanation: 'You can have a maximum of 10 elixir at any time. Any elixir generated beyond this is wasted, so it\'s important to spend it!'
      },
      {
        id: '1-2',
        type: 'multiple-choice',
        question: 'Your opponent plays a Golem (8 elixir) at the back. What should you do?',
        description: 'Strategic decision making is key in Clash Royale.',
        options: [
          { id: 'a', text: 'Wait and defend when it crosses the bridge' },
          { id: 'b', text: 'Push the opposite lane immediately' },
          { id: 'c', text: 'Build up your own push behind your tower' },
          { id: 'd', text: 'Play cards randomly' }
        ],
        correctAnswer: 'b',
        explanation: 'When your opponent plays an expensive card at the back, you should pressure the opposite lane! They won\'t have elixir to defend effectively.'
      },
      {
        id: '1-3',
        type: 'multiple-choice',
        question: 'What is "leaking elixir"?',
        options: [
          { id: 'a', text: 'Spending elixir too quickly' },
          { id: 'b', text: 'Being at max elixir while it continues to generate' },
          { id: 'c', text: 'Using cards inefficiently' },
          { id: 'd', text: 'Defending poorly' }
        ],
        correctAnswer: 'b',
        explanation: 'Leaking elixir means being at maximum capacity (10) while elixir continues to generate. This wastes potential elixir and puts you at a disadvantage.'
      }
    ]
  },
  {
    id: '2',
    title: 'Counter Cards & Positive Trades',
    description: 'Master the art of countering enemy cards while spending less elixir',
    difficulty: 'beginner',
    xpReward: 50,
    order: 2,
    locked: true,
    prerequisite: '1',
    exercises: [
      {
        id: '2-1',
        type: 'multiple-choice',
        question: 'Your opponent plays a Mega Knight (7 elixir). Which is the best counter?',
        description: 'Finding elixir-efficient counters is crucial for positive elixir trades.',
        options: [
          { id: 'a', text: 'P.E.K.K.A (7 elixir)' },
          { id: 'b', text: 'Knight + Skeletons (3+1 = 4 elixir)' },
          { id: 'c', text: 'Sparky (6 elixir)' },
          { id: 'd', text: 'Elite Barbarians (6 elixir)' }
        ],
        correctAnswer: 'b',
        explanation: 'Knight + Skeletons costs only 4 elixir and can fully counter a Mega Knight, giving you a +3 elixir advantage!'
      },
      {
        id: '2-2',
        type: 'multiple-choice',
        question: 'What is a "positive elixir trade"?',
        options: [
          { id: 'a', text: 'Spending more elixir than your opponent' },
          { id: 'b', text: 'Defending or countering using less elixir than the opponent spent' },
          { id: 'c', text: 'Having more elixir in your bar' },
          { id: 'd', text: 'Playing expensive cards' }
        ],
        correctAnswer: 'b',
        explanation: 'A positive elixir trade means you spend less elixir than your opponent to defend or counter their play, giving you an elixir advantage.'
      },
      {
        id: '2-3',
        type: 'multiple-choice',
        question: 'Enemy places Minion Horde (5 elixir). Best counter?',
        options: [
          { id: 'a', text: 'Fireball (4 elixir)' },
          { id: 'b', text: 'Wizard (5 elixir)' },
          { id: 'c', text: 'Arrows (3 elixir)' },
          { id: 'd', text: 'Rocket (6 elixir)' }
        ],
        correctAnswer: 'c',
        explanation: 'Arrows completely eliminate Minion Horde for only 3 elixir, giving you a +2 elixir advantage. Fireball also works but Arrows are more efficient!'
      }
    ]
  },
  {
    id: '3',
    title: 'Cycle & Rotation',
    description: 'Learn how to cycle your deck efficiently and predict opponent cards',
    difficulty: 'intermediate',
    xpReward: 75,
    order: 3,
    locked: true,
    prerequisite: '2',
    exercises: [
      {
        id: '3-1',
        type: 'multiple-choice',
        question: 'What does "cycling" mean in Clash Royale?',
        description: 'Understanding card cycling is essential for advanced gameplay.',
        options: [
          { id: 'a', text: 'Playing cards in a circle pattern' },
          { id: 'b', text: 'Playing cheap cards to get back to a specific card faster' },
          { id: 'c', text: 'Rotating between lanes' },
          { id: 'd', text: 'Using the same card multiple times' }
        ],
        correctAnswer: 'b',
        explanation: 'Cycling means playing cheap cards to quickly get through your deck and return to a specific card you need, like a win condition or counter card.'
      },
      {
        id: '3-2',
        type: 'multiple-choice',
        question: 'Your opponent just used their only air counter. What should you do?',
        options: [
          { id: 'a', text: 'Wait for them to use it again' },
          { id: 'b', text: 'Immediately play your air troops' },
          { id: 'c', text: 'Defend and play it safe' },
          { id: 'd', text: 'Give up' }
        ],
        correctAnswer: 'b',
        explanation: 'When you know your opponent is out of rotation for a key counter card, capitalize immediately! Play your air troops before they can cycle back to their counter.'
      }
    ]
  },
  {
    id: '4',
    title: 'Building Placement & Kiting',
    description: 'Master defensive building placement to distract and control enemy troops',
    difficulty: 'intermediate',
    xpReward: 75,
    order: 4,
    locked: true,
    prerequisite: '3',
    exercises: [
      {
        id: '4-1',
        type: 'multiple-choice',
        question: 'What is "kiting" in Clash Royale?',
        options: [
          { id: 'a', text: 'Flying cards around the arena' },
          { id: 'b', text: 'Using buildings/troops to pull enemies away from their intended path' },
          { id: 'c', text: 'Sending troops to the enemy tower' },
          { id: 'd', text: 'A type of spell' }
        ],
        correctAnswer: 'b',
        explanation: 'Kiting is the technique of using buildings or troops to pull enemy units away from their target, often into the center where both towers can attack them.'
      },
      {
        id: '4-2',
        type: 'multiple-choice',
        question: 'Where should you place a building to pull a Hog Rider to the center?',
        options: [
          { id: 'a', text: 'Right in front of your tower' },
          { id: 'b', text: '3-4 tiles from the river in the center' },
          { id: 'c', text: 'Behind the tower' },
          { id: 'd', text: 'At the bridge' }
        ],
        correctAnswer: 'b',
        explanation: 'Placing a building 3-4 tiles from the river in the center pulls the Hog Rider away from your tower and into range of both towers for maximum damage.'
      }
    ]
  },
  {
    id: '5',
    title: 'Spell Value & Prediction',
    description: 'Learn when and how to use spells for maximum value and tower damage',
    difficulty: 'advanced',
    xpReward: 100,
    order: 5,
    locked: true,
    prerequisite: '4',
    exercises: [
      {
        id: '5-1',
        type: 'multiple-choice',
        question: 'When is the best time to use a prediction spell?',
        options: [
          { id: 'a', text: 'Randomly throughout the match' },
          { id: 'b', text: 'When you know the opponent\'s rotation and their likely response' },
          { id: 'c', text: 'Only in overtime' },
          { id: 'd', text: 'Never' }
        ],
        correctAnswer: 'b',
        explanation: 'Prediction spells work best when you know your opponent\'s card rotation and can predict exactly when and where they\'ll place their counter troops.'
      },
      {
        id: '5-2',
        type: 'multiple-choice',
        question: 'What is "spell cycling" in Clash Royale?',
        options: [
          { id: 'a', text: 'Using spells directly on the tower to chip it down' },
          { id: 'b', text: 'Using all your spells at once' },
          { id: 'c', text: 'Never using spells' },
          { id: 'd', text: 'Cycling through spells randomly' }
        ],
        correctAnswer: 'a',
        explanation: 'Spell cycling is a strategy where you use spells directly on the tower to chip away its health over time, often used when you can\'t break through otherwise.'
      }
    ]
  }
];
