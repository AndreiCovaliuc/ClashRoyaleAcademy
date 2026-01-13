'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import BackButton from '@/components/BackButton';

interface PlayerProfile {
  tag: string;
  name: string;
  trophies: number;
  bestTrophies: number;
  expLevel: number;
  wins: number;
  losses: number;
  arenaName?: string;
  clanName?: string;
  lastUpdated: string;
}

interface DataCollection {
  totalBattles: number;
  recommended: number;
  progress: number;
  status: string;
  message: string;
}

interface OverallStats {
  wins: number;
  losses: number;
  draws: number;
  total: number;
  winRate: number;
  status: string;
  statusEmoji: string;
  statusMessage: string;
}

interface CardStat {
  name: string;
  wins: number;
  losses: number;
  draws: number;
  total: number;
  winRate: number;
}

interface AnalyticsData {
  playerProfile: PlayerProfile;
  dataCollection: DataCollection;
  overallStats: OverallStats;
  cardStats: {
    climbing: CardStat[];
    rising: CardStat[];
    stable: CardStat[];
    slipping: CardStat[];
    struggling: CardStat[];
  };
  opponentAnalysis: {
    hardest: CardStat[];
    easiest: CardStat[];
  };
  metaDecks: Array<{
    archetype: string;
    count: number;
    wins: number;
    losses: number;
    total: number;
    winRate: number;
  }>;
}

interface SearchHistoryItem {
  tag: string;
  name: string;
  timestamp: number;
}

const STORAGE_KEY = 'clash-analytics-history';
const MAX_HISTORY_ITEMS = 5;

export default function AnalyticsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [playerTag, setPlayerTag] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchingBattles, setFetchingBattles] = useState(false);
  const [error, setError] = useState('');
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [searchHistory, setSearchHistory] = useState<SearchHistoryItem[]>([]);

  // Load search history from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setSearchHistory(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse search history');
      }
    }
  }, []);

  // Save to search history
  const saveToHistory = (tag: string, name: string) => {
    const newItem: SearchHistoryItem = {
      tag,
      name,
      timestamp: Date.now()
    };

    const filtered = searchHistory.filter(item => item.tag !== tag);
    const updated = [newItem, ...filtered].slice(0, MAX_HISTORY_ITEMS);

    setSearchHistory(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  // Clear search history
  const clearHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  // Load from history
  const loadFromHistory = async (tag: string) => {
    setPlayerTag(tag);
    setLoading(true);
    setError('');

    try {
      // Step 1: Fetch player data
      const cleanTag = tag.replace('#', '');
      const playerResponse = await fetch(`/api/player/${cleanTag}`);

      if (!playerResponse.ok) {
        const errorData = await playerResponse.json();
        throw new Error(errorData.error || 'Failed to fetch player data');
      }

      // Step 2: Fetch battle log
      setFetchingBattles(true);
      const battlesResponse = await fetch(`/api/player/${cleanTag}/battles`);

      if (!battlesResponse.ok) {
        const errorData = await battlesResponse.json();
        throw new Error(errorData.error || 'Failed to fetch battles');
      }

      const battlesData = await battlesResponse.json();
      setFetchingBattles(false);

      // Step 3: Fetch analytics
      const analyticsResponse = await fetch(`/api/player/${cleanTag}/analytics`);

      if (!analyticsResponse.ok) {
        const errorData = await analyticsResponse.json();
        throw new Error(errorData.error || 'Failed to fetch analytics');
      }

      const analyticsData = await analyticsResponse.json();
      setAnalytics(analyticsData);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setFetchingBattles(false);
    } finally {
      setLoading(false);
    }
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  if (!session) {
    router.push('/auth/signin');
    return null;
  }

  const handleFetchPlayer = async () => {
    if (!playerTag.trim()) {
      setError('Please enter a player tag');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Step 1: Fetch player data
      const cleanTag = playerTag.replace('#', '');
      const playerResponse = await fetch(`/api/player/${cleanTag}`);

      if (!playerResponse.ok) {
        const errorData = await playerResponse.json();
        throw new Error(errorData.error || 'Failed to fetch player data');
      }

      // Step 2: Fetch battle log
      setFetchingBattles(true);
      const battlesResponse = await fetch(`/api/player/${cleanTag}/battles`);

      if (!battlesResponse.ok) {
        const errorData = await battlesResponse.json();
        throw new Error(errorData.error || 'Failed to fetch battles');
      }

      const battlesData = await battlesResponse.json();
      setFetchingBattles(false);

      // Step 3: Fetch analytics
      const analyticsResponse = await fetch(`/api/player/${cleanTag}/analytics`);

      if (!analyticsResponse.ok) {
        const errorData = await analyticsResponse.json();
        throw new Error(errorData.error || 'Failed to fetch analytics');
      }

      const analyticsData = await analyticsResponse.json();
      setAnalytics(analyticsData);

      // Save to history
      saveToHistory(analyticsData.playerProfile.tag, analyticsData.playerProfile.name);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setFetchingBattles(false);
    } finally {
      setLoading(false);
    }
  };

  const handleRefreshBattles = async () => {
    if (!analytics) return;

    setFetchingBattles(true);
    setError('');

    try {
      const cleanTag = analytics.playerProfile.tag.replace('#', '');

      // Fetch new battles
      await fetch(`/api/player/${cleanTag}/battles`);

      // Refresh analytics
      const analyticsResponse = await fetch(`/api/player/${cleanTag}/analytics`);
      const analyticsData = await analyticsResponse.json();
      setAnalytics(analyticsData);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to refresh battles');
    } finally {
      setFetchingBattles(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-900 via-blue-900 to-black text-white">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <BackButton />

        <div className="mt-6">
          <h1 className="text-4xl font-bold text-center mb-2">
            Player Analytics
          </h1>
          <p className="text-center text-gray-300 mb-8">
            Enter your Clash Royale player tag to analyze your performance
          </p>

          {/* Input Section */}
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 mb-8">
            <div className="flex gap-4">
              <input
                type="text"
                value={playerTag}
                onChange={(e) => setPlayerTag(e.target.value)}
                placeholder="Enter player tag (e.g., #2PP)"
                className="flex-1 px-4 py-3 rounded-lg bg-black/30 border border-white/20 focus:border-purple-500 focus:outline-none text-white placeholder-gray-400"
                onKeyPress={(e) => e.key === 'Enter' && handleFetchPlayer()}
              />
              <button
                onClick={handleFetchPlayer}
                disabled={loading}
                data-analyze-button
                className="px-8 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 rounded-lg font-semibold transition-colors"
              >
                {loading ? 'Loading...' : 'Analyze'}
              </button>
            </div>

            {error && (
              <div className="mt-4 p-4 bg-red-500/20 border border-red-500 rounded-lg text-red-200">
                {error}
              </div>
            )}

            {/* Search History */}
            {searchHistory.length > 0 && (
              <div className="mt-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-gray-400">Recent Searches:</p>
                  <button
                    onClick={clearHistory}
                    className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
                  >
                    Clear History
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {searchHistory.map((item) => (
                    <button
                      key={item.tag}
                      onClick={() => loadFromHistory(item.tag)}
                      className="px-3 py-2 bg-purple-600/20 hover:bg-purple-600/40 border border-purple-500/30 hover:border-purple-500/50 rounded-lg text-sm transition-all group"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-purple-300 group-hover:text-purple-200">
                          {item.name}
                        </span>
                        <span className="text-gray-500 group-hover:text-gray-400">
                          {item.tag}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Results */}
          {analytics && (
            <div className="space-y-6">
              {/* Player Info */}
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-2xl font-bold">{analytics.playerProfile.name}</h2>
                    <p className="text-gray-300">{analytics.playerProfile.tag}</p>
                  </div>
                  <button
                    onClick={handleRefreshBattles}
                    disabled={fetchingBattles}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 rounded-lg text-sm transition-colors"
                  >
                    {fetchingBattles ? 'Refreshing...' : 'Refresh Battles'}
                  </button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-gray-400 text-sm">Trophies</p>
                    <p className="text-xl font-bold">🏆 {analytics.playerProfile.trophies}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Best Trophies</p>
                    <p className="text-xl font-bold">🏅 {analytics.playerProfile.bestTrophies}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Level</p>
                    <p className="text-xl font-bold">⭐ {analytics.playerProfile.expLevel}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Arena</p>
                    <p className="text-xl font-bold">🎖️ {analytics.playerProfile.arenaName}</p>
                  </div>
                </div>
              </div>

              {/* Data Collection Status */}
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
                <h3 className="text-xl font-bold mb-4">💾 Data Collection Status</h3>
                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-2">
                    <span>Total Battles: {analytics.dataCollection.totalBattles}</span>
                    <span>Recommended: {analytics.dataCollection.recommended}</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-4">
                    <div
                      className="bg-purple-600 h-4 rounded-full transition-all"
                      style={{ width: `${Math.min(100, analytics.dataCollection.progress)}%` }}
                    />
                  </div>
                </div>
                <p className="text-gray-300 text-sm">{analytics.dataCollection.message}</p>
              </div>

              {/* Overall Performance */}
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
                <h3 className="text-xl font-bold mb-4">
                  📈 Overall Performance (Last {analytics.overallStats.total} Games)
                </h3>
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-green-400">{analytics.overallStats.wins}</p>
                    <p className="text-gray-400">Wins</p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-red-400">{analytics.overallStats.losses}</p>
                    <p className="text-gray-400">Losses</p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-gray-400">{analytics.overallStats.draws}</p>
                    <p className="text-gray-400">Draws</p>
                  </div>
                </div>
                <div className="text-center p-4 bg-black/20 rounded-lg">
                  <p className="text-4xl font-bold mb-2">
                    {analytics.overallStats.statusEmoji} {analytics.overallStats.winRate.toFixed(1)}%
                  </p>
                  <p className="text-xl font-semibold mb-2">{analytics.overallStats.status}</p>
                  <p className="text-gray-300">{analytics.overallStats.statusMessage}</p>
                </div>
              </div>

              {/* Continue in next component */}
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
                <h3 className="text-xl font-bold mb-4">🃏 Your Card Performance</h3>

                {Object.entries(analytics.cardStats).map(([category, cards]) => {
                  if (cards.length === 0) return null;

                  const emoji = category === 'climbing' ? '🚀' :
                    category === 'rising' ? '📈' :
                    category === 'stable' ? '⚖️' :
                    category === 'slipping' ? '📉' : '⚠️';

                  const title = category === 'climbing' ? 'CLIMBING - Keep using these! (60%+)' :
                    category === 'rising' ? 'RISING - Solid performers (55-60%)' :
                    category === 'stable' ? 'STABLE - Balanced (50-55%)' :
                    category === 'slipping' ? 'SLIPPING - Need attention (45-50%)' :
                    'STRUGGLING - Consider replacing (<45%)';

                  return (
                    <div key={category} className="mb-6">
                      <h4 className="font-semibold mb-3">{emoji} {title}</h4>
                      <div className="space-y-2">
                        {cards.slice(0, 10).map((card) => (
                          <div key={card.name} className="flex justify-between items-center p-3 bg-black/20 rounded-lg">
                            <span>{card.name}</span>
                            <div className="flex gap-4 text-sm">
                              <span className="text-gray-400">{card.total} games</span>
                              <span className="text-gray-400">{card.wins}-{card.losses}</span>
                              <span className={`font-semibold ${card.winRate >= 50 ? 'text-green-400' : 'text-red-400'}`}>
                                {card.winRate.toFixed(1)}%
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Opponent Analysis */}
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
                <h3 className="text-xl font-bold mb-4">⚔️ Opponent Card Analysis</h3>

                <div className="mb-6">
                  <h4 className="font-semibold mb-3">💀 Hardest to Beat</h4>
                  <div className="space-y-2">
                    {analytics.opponentAnalysis.hardest.map((card) => (
                      <div key={card.name} className="flex justify-between items-center p-3 bg-black/20 rounded-lg">
                        <span>{card.name}</span>
                        <div className="flex gap-4 text-sm">
                          <span className="text-gray-400">{card.total} games</span>
                          <span className="text-gray-400">{card.wins}-{card.losses}</span>
                          <span className={`font-semibold ${card.winRate >= 50 ? 'text-green-400' : 'text-red-400'}`}>
                            {card.winRate.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-3">✅ Easiest to Beat</h4>
                  <div className="space-y-2">
                    {analytics.opponentAnalysis.easiest.map((card) => (
                      <div key={card.name} className="flex justify-between items-center p-3 bg-black/20 rounded-lg">
                        <span>{card.name}</span>
                        <div className="flex gap-4 text-sm">
                          <span className="text-gray-400">{card.total} games</span>
                          <span className="text-gray-400">{card.wins}-{card.losses}</span>
                          <span className="font-semibold text-green-400">
                            {card.winRate.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Meta Decks */}
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
                <h3 className="text-xl font-bold mb-4">📊 Meta Deck Analysis</h3>
                <div className="space-y-2">
                  {analytics.metaDecks.map((deck) => (
                    <div key={deck.archetype} className="flex justify-between items-center p-3 bg-black/20 rounded-lg">
                      <span className="font-semibold">{deck.archetype}</span>
                      <div className="flex gap-4 text-sm">
                        <span className="text-gray-400">{deck.count} times faced</span>
                        <span className="text-gray-400">{deck.wins}-{deck.losses}</span>
                        <span className={`font-semibold ${deck.winRate >= 50 ? 'text-green-400' : deck.winRate >= 40 ? 'text-yellow-400' : 'text-red-400'}`}>
                          {deck.winRate > 0 ? `${deck.winRate.toFixed(1)}%` : 'N/A'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-center text-gray-400 text-sm">
                💡 Tip: Run this analysis regularly to build up more data for better insights!
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
