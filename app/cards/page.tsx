'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import BackButton from '@/components/BackButton';
import { getCardImageUrl } from '@/data/cards';
import { useCards } from '@/hooks/useCards';

export default function CardsPage() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [rarityFilter, setRarityFilter] = useState<string>('all');
  const [evoFilter, setEvoFilter] = useState<string>('all');
  const [costFilter, setCostFilter] = useState<string>('all');
  const { cards, loading, isFromApi } = useCards();

  const filteredCards = cards.filter(card => {
    // Search filter
    const matchesSearch = card.displayName.toLowerCase().includes(searchTerm.toLowerCase());

    // Rarity filter
    const matchesRarity = rarityFilter === 'all' || card.rarity?.toLowerCase() === rarityFilter.toLowerCase();

    // Type filter (base/evolution/hero)
    const matchesEvo = evoFilter === 'all' ||
      (evoFilter === 'evo' && card.isEvolution) ||
      (evoFilter === 'hero' && card.isHero) ||
      (evoFilter === 'base' && !card.isEvolution && !card.isHero);

    // Cost filter
    const matchesCost = costFilter === 'all' ||
      (card.elixirCost !== undefined && card.elixirCost.toString() === costFilter);

    return matchesSearch && matchesRarity && matchesEvo && matchesCost;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-2xl font-bold text-cyan-400">Loading Cards...</div>
          <p className="text-gray-400 text-sm mt-2">Fetching from Clash Royale API</p>
        </div>
      </div>
    );
  }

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
          <div className="text-center mb-4">
            <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">
              All Cards
            </h1>
            <p className="text-gray-400 text-sm">
              Browse all {cards.length} Clash Royale cards
              {isFromApi && <span className="ml-2 text-green-400 text-xs">● Live from API</span>}
              {!isFromApi && !loading && <span className="ml-2 text-yellow-400 text-xs">● Fallback Mode</span>}
            </p>
          </div>

          {/* Search Bar */}
          <div className="mb-4 max-w-md mx-auto">
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search cards..."
                className="w-full bg-slate-800/50 border-2 border-slate-700 focus:border-cyan-500 rounded-xl px-4 py-2 pl-10 text-white transition-colors outline-none text-sm"
              />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg">🔍</span>
            </div>
          </div>

          {/* Filters */}
          <div className="mb-4 max-w-4xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              {/* Rarity Filter */}
              <div>
                <label className="block text-xs text-gray-400 mb-1 font-semibold">Rarity</label>
                <select
                  value={rarityFilter}
                  onChange={(e) => setRarityFilter(e.target.value)}
                  className="w-full bg-slate-800/50 border-2 border-slate-700 focus:border-cyan-500 rounded-lg px-3 py-2 text-white text-sm outline-none transition-colors"
                >
                  <option value="all">All</option>
                  <option value="common">Common</option>
                  <option value="rare">Rare</option>
                  <option value="epic">Epic</option>
                  <option value="legendary">Legendary</option>
                  <option value="champion">Champion</option>
                </select>
              </div>

              {/* Type Filter */}
              <div>
                <label className="block text-xs text-gray-400 mb-1 font-semibold">Type</label>
                <select
                  value={evoFilter}
                  onChange={(e) => setEvoFilter(e.target.value)}
                  className="w-full bg-slate-800/50 border-2 border-slate-700 focus:border-cyan-500 rounded-lg px-3 py-2 text-white text-sm outline-none transition-colors"
                >
                  <option value="all">All</option>
                  <option value="base">Base Cards</option>
                  <option value="evo">Evolutions</option>
                  <option value="hero">Heroes</option>
                </select>
              </div>

              {/* Cost Filter */}
              <div>
                <label className="block text-xs text-gray-400 mb-1 font-semibold">Elixir Cost</label>
                <select
                  value={costFilter}
                  onChange={(e) => setCostFilter(e.target.value)}
                  className="w-full bg-slate-800/50 border-2 border-slate-700 focus:border-cyan-500 rounded-lg px-3 py-2 text-white text-sm outline-none transition-colors"
                >
                  <option value="all">All</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                  <option value="4">4</option>
                  <option value="5">5</option>
                  <option value="6">6</option>
                  <option value="7">7</option>
                  <option value="8">8</option>
                  <option value="9">9</option>
                  <option value="10">10</option>
                </select>
              </div>

              {/* Reset Button */}
              <div className="flex items-end">
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setRarityFilter('all');
                    setEvoFilter('all');
                    setCostFilter('all');
                  }}
                  className="w-full bg-slate-700/50 hover:bg-slate-700 border-2 border-slate-600 hover:border-cyan-500 rounded-lg px-3 py-2 text-white text-sm font-semibold transition-colors"
                >
                  Reset
                </button>
              </div>
            </div>

            <p className="text-center text-gray-500 text-xs mt-3">
              {filteredCards.length} card{filteredCards.length !== 1 ? 's' : ''} found
            </p>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-2">
            {filteredCards.map((card) => (
              <div
                key={card.name}
                id={`card-${card.name}`}
                className="group relative bg-slate-800/50 backdrop-blur-xl rounded-xl overflow-hidden border-2 border-slate-700 hover:border-cyan-500 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-cyan-500/30"
              >
                {/* Card Image */}
                <div className="aspect-[3/4] relative bg-gradient-to-br from-slate-700 to-slate-800">
                  <img
                    src={getCardImageUrl(card.name, card)}
                    alt={card.displayName}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    style={{ imageRendering: 'crisp-edges' }}
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      // Hide the entire card container when image fails to load
                      const cardContainer = target.closest(`#card-${card.name}`) as HTMLElement;
                      if (cardContainer) {
                        cardContainer.style.display = 'none';
                      }
                    }}
                  />
                </div>

                {/* Card Name */}
                <div className="p-2 text-center">
                  <h3 className="text-xs font-bold text-white group-hover:text-cyan-400 transition-colors line-clamp-2">
                    {card.displayName}
                  </h3>
                </div>

                {/* Hover Glow Effect */}
                <div className="absolute inset-0 bg-gradient-to-t from-cyan-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
              </div>
            ))}
          </div>

          {/* No Results */}
          {filteredCards.length === 0 && (
            <div className="text-center py-8">
              <h3 className="text-xl font-bold text-gray-400 mb-1">No cards found</h3>
              <p className="text-gray-500 text-sm">Try searching for something else</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
