# Clash Royale Academy

A comprehensive learning platform for mastering Clash Royale tactics and strategies, featuring interactive lessons, player analytics, community forums, and competitive leaderboards.

## Features

### Interactive Learning System
- **Progressive Lesson System**: 5 comprehensive lessons covering different aspects of Clash Royale gameplay
- **Interactive Exercises**: Multiple-choice quizzes with instant feedback
- **Unlock System**: Complete lessons to unlock advanced tactics
- **XP & Level System**: Earn experience points and level up as you learn
- **Streak Tracking**: Maintain daily learning streaks for bonus rewards

### Player Analytics & Statistics
- **Player Profile Lookup**: Search and view any Clash Royale player by their player tag
- **Real-time Stats**: Display current trophies, best trophies, wins/losses, and more
- **Battle History**: View recent battle logs and performance analytics
- **Performance Tracking**: Analyze player progression over time
- **Clan Information**: See clan membership and stats

### Community Forum
- **Topic Creation**: Create discussion topics with custom titles and descriptions
- **Deck Sharing**: Share your deck builds with the community using visual card selection
- **Threaded Replies**: Comment and reply to forum topics
- **Like/Dislike System**: Vote on topics and replies
- **View Tracking**: Track topic popularity with view counts
- **User Profiles**: Click on usernames to view member profiles

### Interactive Card Database
- **Complete Card Library**: Browse all Clash Royale cards with detailed information
- **Visual Card Display**: High-quality card images with rarity indicators
- **Card Filtering**: Filter cards by type (Troop, Building, Spell)
- **Card Stats**: View elixir cost, rarity, and card descriptions
- **Arena Information**: See which arena unlocks each card

### Arena Guide
- **Arena Progression**: View all arenas from Training Camp to Ultimate Champion
- **Trophy Requirements**: See trophy ranges for each arena
- **Visual Guides**: Arena images and descriptions
- **Unlock Information**: Learn what each arena unlocks

### Competitive Leaderboard
- **Global Rankings**: See top players ranked by XP
- **User Stats Display**: View levels, XP, and lesson completion for top players
- **Your Ranking**: See where you stand among all players
- **Real-time Updates**: Leaderboard updates as players progress

### User Profile System
- **Personal Dashboard**: View your progress, stats, and achievements
- **Public Profiles**: Visit other players' profiles to see their progress
- **Progress Tracking**: Monitor lesson completion, XP earned, and current level
- **Streak Display**: Show off your learning consistency with streak badges
- **Avatar Support**: Profile pictures via OAuth providers

### Authentication & Security
- **Google Sign In**: Quick authentication with Google accounts
- **Credentials Sign In**: Traditional email/password authentication
- **Password Reset**: Forgot password functionality via email
- **Secure Sessions**: NextAuth.js powered session management
- **Multi-Device Sync**: Access your progress from any device

### Beautiful UI/UX
- **Duolingo-Inspired Design**: Familiar, engaging interface
- **Fully Responsive**: Optimized for desktop, tablet, and mobile
- **Smooth Animations**: Polished transitions and effects
- **Color-Coded Difficulty**: Easy visual identification of lesson difficulty
- **Dark Theme Ready**: Modern, easy-on-the-eyes design
- **Real-time Notifications**: Toast notifications for user actions

## Tech Stack

- **Next.js 16** - React framework with App Router and Turbopack
- **TypeScript** - Full type safety throughout the application
- **Tailwind CSS v4** - Modern utility-first styling
- **PostgreSQL** - Robust relational database
- **Prisma ORM** - Type-safe database access and migrations
- **NextAuth.js** - Complete authentication solution
- **React 19** - Latest React features and hooks
- **Resend** - Email service for password resets
- **Clash Royale API** - Real-time player and game data

## Getting Started

### Prerequisites

- Node.js 18+ and npm installed
- PostgreSQL database (local or hosted)
- Google Cloud Console account (for Google OAuth)
- Clash Royale API key from [developer.clashroyale.com](https://developer.clashroyale.com/)

### Quick Start

1. **Clone the Repository**
   ```bash
   git clone <your-repo-url>
   cd clash-royale-academy
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Setup Environment Variables**

   Copy `.env.example` to `.env.local` and fill in your credentials:
   ```bash
   cp .env.example .env.local
   ```

   See [SETUP_GUIDE.md](SETUP_GUIDE.md) for detailed instructions on:
   - Setting up PostgreSQL database
   - Configuring Google OAuth
   - Getting a Clash Royale API key
   - Email configuration with Resend

4. **Setup Database**
   ```bash
   # Run database migrations
   npx prisma migrate dev

   # Generate Prisma Client
   npx prisma generate
   ```

5. **Start Development Server**
   ```bash
   npm run dev
   ```

6. **Access the App**

   Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
clash-royale-academy/
├── app/
│   ├── page.tsx                      # Home page with lesson tree
│   ├── lesson/[id]/page.tsx          # Individual lesson page
│   ├── analytics/page.tsx            # Player analytics dashboard
│   ├── forum/
│   │   ├── page.tsx                  # Forum homepage
│   │   └── [id]/page.tsx             # Individual forum topic
│   ├── profile/
│   │   ├── page.tsx                  # Current user profile
│   │   └── [userId]/page.tsx         # Other user profiles
│   ├── cards/page.tsx                # Card database
│   ├── arenas/page.tsx               # Arena guide
│   ├── quiz/page.tsx                 # Quiz section
│   ├── auth/
│   │   ├── signin/page.tsx           # Sign in page
│   │   ├── forgot-password/page.tsx  # Password reset request
│   │   └── reset-password/page.tsx   # Password reset form
│   └── api/
│       ├── auth/                     # Authentication endpoints
│       ├── forum/                    # Forum CRUD operations
│       ├── player/                   # Clash Royale API integration
│       ├── cards/                    # Card data endpoints
│       └── leaderboard/              # Leaderboard data
├── components/
│   ├── Header.tsx                    # Navigation header
│   ├── LessonCard.tsx                # Lesson display component
│   ├── ExerciseCard.tsx              # Quiz component
│   ├── LessonResults.tsx             # Results screen
│   ├── BackButton.tsx                # Navigation button
│   └── LoadingState.tsx              # Loading indicators
├── lib/
│   ├── auth.ts                       # NextAuth configuration
│   ├── prisma.ts                     # Prisma client
│   └── progressUtils.ts              # Progress calculations
├── prisma/
│   └── schema.prisma                 # Database schema
└── data/
    └── lessons.ts                    # Lesson content data
```

## Key Features Detail

### Lesson Topics

1. **Elixir Management Basics** (Beginner)
   - Learn to manage elixir efficiently
   - Understand elixir advantage concepts
   - Avoid leaking elixir

2. **Counter Cards & Positive Trades** (Beginner)
   - Master elixir-efficient counters
   - Learn positive elixir trades
   - Optimize your defense

3. **Cycle & Rotation** (Intermediate)
   - Understand deck cycling
   - Track opponent cards
   - Predict enemy plays

4. **Building Placement & Kiting** (Intermediate)
   - Master defensive building placement
   - Learn kiting techniques
   - Control enemy troop paths

5. **Spell Value & Prediction** (Advanced)
   - Maximize spell effectiveness
   - Master prediction spells
   - Learn spell cycling strategies

## Development Commands

```bash
# Development
npm run dev              # Start development server
npm run build            # Build for production
npm start                # Start production server
npm run lint             # Run ESLint

# Database Management
npx prisma studio        # Open database GUI
npx prisma migrate dev   # Create new migration
npx prisma generate      # Generate Prisma Client
npx prisma migrate reset # Reset database (caution!)
npx prisma db push       # Push schema without migration
npx prisma db pull       # Pull schema from database
```

## Database Models

The application uses the following main database models:

- **User** - User accounts with authentication and profile data
- **Account** - OAuth provider connections
- **Session** - Active user sessions
- **UserProgress** - Lesson completion tracking
- **ForumTopic** - Community forum posts
- **ForumReply** - Forum post replies
- **ForumLike/ForumDislike** - Forum voting system
- **PlayerProfile** - Cached Clash Royale player data
- **Notification** - User notifications

See [prisma/schema.prisma](prisma/schema.prisma) for the complete schema.

## API Integration

### Clash Royale API

The application integrates with the official Clash Royale API to fetch real-time player data:

- Player profiles and statistics
- Battle history and performance
- Clan information
- Trophy progression

**Important**: The Clash Royale API key is IP-restricted. You must create a new API key whenever your IP address changes. See [SETUP_GUIDE.md](SETUP_GUIDE.md) for details.

## Customization

### Adding New Lessons

Edit [data/lessons.ts](data/lessons.ts):

```typescript
{
  id: '6',
  title: 'Your New Lesson',
  description: 'Lesson description',
  difficulty: 'beginner' | 'intermediate' | 'advanced',
  xpReward: 50,
  order: 6,
  locked: true,
  prerequisite: '5',
  exercises: [
    {
      id: '6-1',
      type: 'multiple-choice',
      question: 'Your question here',
      options: ['Option 1', 'Option 2', 'Option 3', 'Option 4'],
      correctAnswer: 0,
      explanation: 'Explanation for the answer'
    }
  ]
}
```

### Changing XP Requirements

Edit [lib/progressUtils.ts](lib/progressUtils.ts):

```typescript
export const calculateLevel = (xp: number): number => {
  return Math.floor(xp / 100) + 1; // Adjust 100 to change XP per level
};
```

## Troubleshooting

### Common Issues

**Database Connection Error**
- Ensure PostgreSQL is running
- Check DATABASE_URL in .env.local
- Verify database exists
- Try using 127.0.0.1 instead of localhost

**Clash Royale API 403 Error**
- Your IP address has changed
- Create a new API key at [developer.clashroyale.com](https://developer.clashroyale.com/)
- Update CLASH_ROYALE_API_KEY in .env.local
- Restart the development server

**OAuth Login Issues**
- Verify redirect URIs match exactly in OAuth provider settings
- Check that CLIENT_ID and CLIENT_SECRET are correct
- Ensure NEXTAUTH_URL matches your current URL

**Build Errors**
```bash
# Clear Next.js cache
rm -rf .next

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Regenerate Prisma Client
npx prisma generate
```

## Security Best Practices

- **Never commit .env.local** to version control (it's in .gitignore)
- **Use strong passwords** for database and admin accounts
- **Rotate API keys** regularly
- **Enable SSL** for production PostgreSQL connections
- **Keep dependencies updated** with `npm audit` and `npm update`
- **Use environment variables** in your hosting platform for production secrets

## Production Deployment

### Preparation Checklist

1. Update environment variables:
   - Set `NEXTAUTH_URL` to your production domain
   - Update `DATABASE_URL` to production database
   - Add production OAuth redirect URIs

2. Database setup:
   ```bash
   # On production server
   npx prisma migrate deploy
   ```

3. Build the application:
   ```bash
   npm run build
   npm start
   ```

### Recommended Hosting Platforms

- **Vercel** - Optimized for Next.js, easy deployment
- **Railway** - Full-stack hosting with PostgreSQL
- **Render** - Great for Node.js and databases
- **DigitalOcean** - Complete control with App Platform

## Contributing

This is a personal project. Feel free to fork and customize for your own use.

## License

This project is for educational purposes.

## Acknowledgments

- Clash Royale is a trademark of Supercell
- Card images and game data courtesy of Supercell
- UI/UX inspired by Duolingo's gamified learning approach

Enjoy building your Clash Royale skills!
