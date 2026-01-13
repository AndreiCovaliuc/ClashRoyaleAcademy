# Player Analytics Feature - User Guide

## Overview

The Player Analytics feature allows users to track their Clash Royale performance by entering their player tag. The system fetches battle history from the Clash Royale API and provides detailed insights into:

- Overall win/loss rates
- Individual card performance
- Cards you struggle against
- Meta deck analysis
- Performance trends

## How to Use

### 1. Navigate to Analytics

Click the **"Analytics"** button in the top navigation bar (orange button) or visit `/analytics`

### 2. Enter Your Player Tag

- Enter your Clash Royale player tag (e.g., `#2PP` or `2PP`)
- The `#` is optional - the system will add it automatically
- Click **"Analyze"** or press Enter

### 3. View Your Stats

The system will:
1. Fetch your player profile from Clash Royale
2. Download your recent battle history (last 25 battles from API)
3. Calculate comprehensive analytics

### 4. Refresh Battle Data

Click **"Refresh Battles"** to fetch new battles and update your analytics.

**Important:** The Clash Royale API only provides the last 25 battles, so refresh regularly to build up historical data!

## Features

### 📊 Data Collection Status

Shows how many battles you have stored and progress towards 500 battles (recommended for accurate insights).

### 📈 Overall Performance

- Win/Loss/Draw record
- Overall win rate percentage
- Status indicator (Climbing, Rising, Stable, Slipping, Struggling)
- Personalized performance message

### 🃏 Your Card Performance

Cards are grouped by performance:

- **🚀 CLIMBING (60%+)** - Keep using these cards!
- **📈 RISING (55-60%)** - Solid performers
- **⚖️ STABLE (50-55%)** - Balanced performance
- **📉 SLIPPING (45-50%)** - Need attention
- **⚠️ STRUGGLING (<45%)** - Consider replacing

Each card shows:
- Total games played
- Win-Loss record
- Win rate percentage

### ⚔️ Opponent Card Analysis

#### 💀 Hardest to Beat
Cards that appear in opponent decks when you lose most often. These are your problem matchups!

#### ✅ Easiest to Beat
Cards you have high success against. Use this to understand your strengths.

### 📊 Meta Deck Analysis

Shows which deck archetypes you face most often and your win rate against each:

- Hog Cycle
- Log Bait
- Golem Beatdown
- X-Bow
- P.E.K.K.A Bridge Spam
- And many more...

## API Routes

The feature uses these API endpoints:

1. **GET `/api/player/[tag]`** - Fetch and save player profile
2. **GET `/api/player/[tag]/battles`** - Fetch and save battle log
3. **GET `/api/player/[tag]/analytics`** - Calculate and return analytics

## Database Schema

### PlayerProfile
Stores player information linked to your user account:
- Player tag
- Player name
- Trophies, level, arena
- Win/loss totals

### Battle
Stores individual battle records:
- Battle timestamp
- Battle type and game mode
- Your cards and opponent's cards
- Crowns and result (win/loss/draw)
- Full raw battle data

## Tips for Best Results

1. **Build Your Database**: Run the analytics regularly to collect more battles
   - The API only provides the last 25 battles
   - Refresh daily to build a comprehensive history

2. **Minimum Battles**:
   - 100 battles: Good starting point
   - 300 battles: Reliable insights
   - 500+ battles: Excellent accuracy

3. **Track Over Time**: Your analytics will improve as you collect more data

4. **Act on Insights**:
   - Replace struggling cards
   - Focus on using climbing cards
   - Study your hard matchups
   - Understand which meta decks give you trouble

## Technical Implementation

### Backend (API + Database)
- Prisma schema with `PlayerProfile` and `Battle` models
- Analytics utilities in `lib/analyticsUtils.ts`
- API routes in `app/api/player/[tag]/`

### Frontend
- Analytics page at `app/analytics/page.tsx`
- Real-time data fetching
- Beautiful UI with grouped card performance
- Progress indicators and status messages

## Privacy & Data

- Your battle data is stored in your private database
- Only you can see your analytics (requires login)
- Data is fetched from the official Clash Royale API
- No data is shared with third parties

## Troubleshooting

### "Player not found"
- Double-check your player tag
- Make sure the tag is correct (you can find it in-game)

### "API key not configured"
- Contact administrator - API key needs to be set in `.env.local`

### No battles showing
- Try refreshing battles
- Make sure you've played recent matches
- The API may be temporarily unavailable

### Low battle count
- This is normal at first
- Keep refreshing daily to build your database
- The Clash Royale API limits history to last 25 battles

## Future Enhancements

Potential additions:
- Multiple player tag tracking
- Deck-specific analytics
- Time-based performance trends
- Export analytics to PDF/CSV
- Deck recommendation engine based on your stats
- Comparison with other players
- Arena-specific performance tracking

---

**Enjoy analyzing your Clash Royale performance!** 📊🎮
