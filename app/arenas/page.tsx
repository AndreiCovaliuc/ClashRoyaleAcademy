'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import BackButton from '@/components/BackButton';
import { arenas, formatTrophyRange } from '@/data/arenas';
import { getCardImageUrl } from '@/data/cards';
import { useCards } from '@/hooks/useCards';

export default function ArenasPage() {
  const router = useRouter();
  const { cards } = useCards();
  const [selectedArena, setSelectedArena] = useState<number | null>(null);

  const getCardDisplayName = (cardName: string) => {
    return cards.find(c => c.name === cardName)?.displayName || cardName;
  };

  const getCardData = (cardName: string) => {
    return cards.find(c => c.name === cardName);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-hidden relative">
      {/* Animated Background */}
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-900/20 via-slate-950 to-purple-900/20"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMzLjMxNCAwIDYgMi42ODYgNiA2cy0yLjY4NiA2LTYgNi02LTIuNjg2LTYtNiAyLjY4Ni02IDYtNnoiIHN0cm9rZT0iIzA4OTFiMiIgc3Ryb2tlLW9wYWNpdHk9Ii4xIi8+PC9nPjwvc3ZnPg==')] opacity-20"></div>
      </div>

      <div className="relative z-10">
        {/* Top Navigation */}
        <div className="border-b border-cyan-500/20 bg-slate-900/50 backdrop-blur-xl">
          <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <BackButton />
          </div>
        </div>

        {/* Header */}
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="text-center mb-6">
            <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">
              Arenas
            </h1>
            <p className="text-gray-400 text-sm">Explore all {arenas.length} arenas and their unlockable cards</p>
          </div>

          {/* Arenas List */}
          <div className="space-y-4">
            {arenas.map((arena) => {
              const isExpanded = selectedArena === arena.id;

              return (
                <div
                  key={arena.id}
                  className="bg-slate-800/50 backdrop-blur-xl rounded-2xl border-2 border-slate-700 hover:border-cyan-500 transition-all duration-300 overflow-hidden"
                >
                  {/* Arena Header */}
                  <button
                    onClick={() => setSelectedArena(isExpanded ? null : arena.id)}
                    className="w-full p-4 sm:p-6 flex items-center justify-between hover:bg-slate-700/30 transition-colors"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 flex-shrink-0 rounded-xl overflow-hidden bg-gradient-to-br from-slate-700 to-slate-800 border-2 border-cyan-500/30">
                        <img
                          src={arena.imageUrl}
                          alt={arena.name}
                          className="w-full h-full object-cover"
                          loading="lazy"
                          style={{ imageRendering: 'crisp-edges' }}
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            target.parentElement!.innerHTML = `<div class="w-full h-full flex items-center justify-center text-4xl">${arena.icon}</div>`;
                          }}
                        />
                      </div>
                      <div className="text-left">
                        <h2 className="text-xl sm:text-2xl font-bold text-white mb-1">
                          {arena.name}
                        </h2>
                        <div className="flex items-center space-x-2 text-sm">
                          <span className="text-gray-400">Trophy Range:</span>
                          <span className="text-cyan-400 font-semibold">
                            {formatTrophyRange(arena)}
                          </span>
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {arena.cardsUnlocked.length} card{arena.cardsUnlocked.length !== 1 ? 's' : ''} unlocked
                        </div>
                      </div>
                    </div>
                    <div className={`text-2xl transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}>
                      ▼
                    </div>
                  </button>

                  {/* Arena Cards (Expandable) */}
                  {isExpanded && (
                    <div className="px-4 sm:px-6 pb-4 sm:pb-6 border-t border-slate-700">
                      <div className="mt-4">
                        <h3 className="text-lg font-bold text-white mb-3 flex items-center">
                          <span className="mr-2">🃏</span>
                          Cards Unlocked in {arena.name}
                        </h3>

                        {arena.cardsUnlocked.length > 0 ? (
                          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-2">
                            {arena.cardsUnlocked.map((cardName) => (
                              <div
                                key={cardName}
                                className="group relative bg-slate-700/50 rounded-xl overflow-hidden border-2 border-slate-600 hover:border-cyan-400 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-cyan-500/30"
                              >
                                {/* Card Image */}
                                <div className="aspect-[3/4] relative bg-gradient-to-br from-slate-600 to-slate-700">
                                  <img
                                    src={getCardImageUrl(cardName, getCardData(cardName))}
                                    alt={getCardDisplayName(cardName)}
                                    className="w-full h-full object-cover"
                                    loading="lazy"
                                    style={{ imageRendering: 'crisp-edges' }}
                                    onError={(e) => {
                                      const target = e.target as HTMLImageElement;
                                      target.style.display = 'none';
                                    }}
                                  />
                                </div>

                                {/* Card Name */}
                                <div className="p-2 text-center">
                                  <h4 className="text-xs font-bold text-white group-hover:text-cyan-400 transition-colors line-clamp-2">
                                    {getCardDisplayName(cardName)}
                                  </h4>
                                </div>

                                {/* Hover Glow Effect */}
                                <div className="absolute inset-0 bg-gradient-to-t from-cyan-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-8 text-gray-400">
                            <div className="text-4xl mb-2">🎯</div>
                            <p className="text-sm">No specific cards unlocked in this arena</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Info Box */}
          <div className="mt-6 bg-slate-800/30 rounded-xl p-4 border border-cyan-500/20">
            <p className="text-xs text-gray-400 text-center">
              💡 Click on any arena to view the cards that unlock when you reach that trophy range
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
