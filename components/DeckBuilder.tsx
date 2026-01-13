'use client';

import { useState, useEffect } from 'react';
import { getCardImageUrl } from '@/data/cards';
import { useCards } from '@/hooks/useCards';
import Toast from './Toast';

interface DeckBuilderProps {
  initialDeck?: string[];
  onDeckChange: (deck: string[]) => void;
}

export default function DeckBuilder({ initialDeck = [], onDeckChange }: DeckBuilderProps) {
  const [selectedCards, setSelectedCards] = useState<string[]>(initialDeck);
  const [searchTerm, setSearchTerm] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [cardToRemove, setCardToRemove] = useState<number | null>(null);
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [rarityFilter, setRarityFilter] = useState<string>('all');
  const [costFilter, setCostFilter] = useState<string>('all');
  const { cards, loading } = useCards();

  const MAX_DECK_SIZE = 8;
  const MAX_EVOLUTION_CARDS = 2;
  const MAX_HERO_CARDS = 2;

  useEffect(() => {
    onDeckChange(selectedCards);
  }, [selectedCards, onDeckChange]);

  // Get the base card name (without -evolution or -hero suffix)
  const getBaseCardName = (cardName: string): string => {
    return cardName.replace('-evolution', '').replace('-hero', '');
  };

  // Check if deck contains the card or its variant (base/evolution/hero)
  const hasCardOrVariant = (cardName: string): boolean => {
    const baseName = getBaseCardName(cardName);
    return selectedCards.some(card => {
      const cardBaseName = getBaseCardName(card);
      return cardBaseName === baseName;
    });
  };

  const toggleCard = (cardName: string) => {
    if (selectedCards.includes(cardName)) {
      // Remove card
      setSelectedCards(selectedCards.filter(c => c !== cardName));
      setCardToRemove(null);
    } else {
      // Check if deck is full
      if (selectedCards.length >= MAX_DECK_SIZE) {
        return;
      }

      // Check if base card, evolution, or hero variant already exists
      if (hasCardOrVariant(cardName)) {
        const displayName = getCardDisplayName(cardName);
        const isEvolution = cardName.includes('-evolution');
        const isHero = cardName.includes('-hero');

        let variantType = '';
        if (isEvolution) {
          variantType = 'base or hero version';
        } else if (isHero) {
          variantType = 'base or evolution version';
        } else {
          variantType = 'evolution or hero version';
        }

        setToastMessage(`Cannot add ${displayName} - ${variantType} already in deck!`);
        return;
      }

      // Check evolution limit (max 2 evolution cards)
      const isEvolutionCard = cardName.includes('-evolution');
      if (isEvolutionCard) {
        const evolutionCount = selectedCards.filter(c => c.includes('-evolution')).length;
        if (evolutionCount >= MAX_EVOLUTION_CARDS) {
          setToastMessage('Maximum 2 evolution cards allowed per deck!');
          return;
        }
      }

      // Check hero limit (max 2 hero cards)
      const isHeroCard = cardName.includes('-hero');
      if (isHeroCard) {
        const heroCount = selectedCards.filter(c => c.includes('-hero')).length;
        if (heroCount >= MAX_HERO_CARDS) {
          setToastMessage('Maximum 2 hero cards allowed per deck!');
          return;
        }
      }

      // Add card
      setSelectedCards([...selectedCards, cardName]);
    }
  };

  const clearDeck = () => {
    setSelectedCards([]);
  };

  // Drag and drop handlers for reordering
  const handleDragStart = (index: number) => {
    if (selectedCards[index]) {
      setDraggedIndex(index);
    }
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    setHoveredIndex(index);
  };

  const handleDragLeave = () => {
    setHoveredIndex(null);
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === dropIndex) return;

    const newCards = [...selectedCards];

    // Simple swap: exchange the cards at draggedIndex and dropIndex
    const temp = newCards[draggedIndex];
    newCards[draggedIndex] = newCards[dropIndex];
    newCards[dropIndex] = temp;

    setSelectedCards(newCards);
    setDraggedIndex(null);
    setHoveredIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setHoveredIndex(null);
  };

  const filteredCards = cards.filter(card => {
    // Search filter
    const matchesSearch = card.displayName.toLowerCase().includes(searchTerm.toLowerCase());

    // Rarity filter
    const matchesRarity = rarityFilter === 'all' || card.rarity?.toLowerCase() === rarityFilter.toLowerCase();

    // Type filter (base/evolution/hero)
    const matchesType = typeFilter === 'all' ||
      (typeFilter === 'evo' && card.isEvolution) ||
      (typeFilter === 'hero' && card.isHero) ||
      (typeFilter === 'base' && !card.isEvolution && !card.isHero);

    // Cost filter
    const matchesCost = costFilter === 'all' ||
      (card.elixirCost !== undefined && card.elixirCost.toString() === costFilter);

    return matchesSearch && matchesRarity && matchesType && matchesCost;
  });

  const getCardDisplayName = (cardName: string) => {
    return cards.find(c => c.name === cardName)?.displayName || cardName;
  };

  return (
    <>
      {toastMessage && (
        <Toast
          message={toastMessage}
          type="warning"
          onClose={() => setToastMessage(null)}
        />
      )}
      <div className="space-y-6 relative">
        {/* Selected Deck Display */}
        <div className="pb-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-bold text-white flex items-center">
            <span className="mr-2">🃏</span>
            Your Deck ({selectedCards.length}/{MAX_DECK_SIZE})
          </h3>
          {selectedCards.length > 0 && (
            <button
              onClick={clearDeck}
              className="text-sm text-red-400 hover:text-red-300 transition-colors"
            >
              Clear All
            </button>
          )}
        </div>

        {/* Deck Slots */}
        <div className="grid grid-cols-4 gap-3 bg-slate-800/90 backdrop-blur-xl rounded-xl p-4 border-2 border-slate-700 shadow-2xl">
          {Array.from({ length: MAX_DECK_SIZE }).map((_, index) => {
            const cardName = selectedCards[index];
            const isDragging = draggedIndex === index;
            const isDropTarget = hoveredIndex === index && draggedIndex !== null;
            const isRemoveMode = cardToRemove === index;

            return (
              <div key={index} className="relative">
                <div
                  draggable={!!cardName}
                  onDragStart={() => handleDragStart(index)}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, index)}
                  onDragEnd={handleDragEnd}
                  className={`aspect-[3/4] rounded-lg border-2 transition-all duration-300 perspective-1000 ${
                    cardName
                      ? 'border-cyan-500 bg-slate-700 cursor-grab active:cursor-grabbing'
                      : 'border-dashed border-slate-600 bg-slate-800/50'
                  } ${isDragging ? 'opacity-50 scale-95' : ''} ${
                    isDropTarget ? 'ring-4 ring-cyan-400 ring-opacity-60 scale-105' : ''
                  }`}
                  onClick={() => cardName && setCardToRemove(isRemoveMode ? null : index)}
                  style={{
                    transformStyle: 'preserve-3d',
                  }}
                >
                  {cardName ? (
                    <div className="relative w-full h-full group">
                      {/* Animated gradient background glow */}
                      <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 rounded-lg opacity-0 group-hover:opacity-30 blur-xl transition-all duration-500 animate-pulse-slow -z-10"></div>

                      {/* Card image with 3D effect */}
                      <div className="relative w-full h-full overflow-hidden rounded-md transform-gpu transition-all duration-300 group-hover:scale-110 group-hover:rotate-1">
                        <img
                          src={getCardImageUrl(cardName, cards.find(c => c.name === cardName))}
                          alt={getCardDisplayName(cardName)}
                          className="w-full h-full object-cover transform transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                          style={{ imageRendering: 'crisp-edges' }}
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            // Show placeholder or fallback if image fails
                            target.style.display = 'none';
                          }}
                        />

                        {/* Shimmer effect overlay */}
                        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 animate-shimmer"></div>
                        </div>

                        {/* Particle sparkle effect */}
                        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <div className="absolute top-2 right-2 w-1 h-1 bg-cyan-400 rounded-full animate-ping"></div>
                          <div className="absolute bottom-4 left-3 w-1 h-1 bg-purple-400 rounded-full animate-ping" style={{ animationDelay: '0.2s' }}></div>
                          <div className="absolute top-6 left-6 w-1 h-1 bg-pink-400 rounded-full animate-ping" style={{ animationDelay: '0.4s' }}></div>
                        </div>
                      </div>

                      {/* Drag indicator */}
                      {!isDragging && (
                        <div className="absolute top-1 left-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <div className="bg-black/60 backdrop-blur-sm rounded px-1.5 py-0.5 text-xs font-bold text-cyan-400">
                            ⋮⋮
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-3xl text-slate-600 transition-all duration-300 hover:text-cyan-500 hover:scale-110">
                      +
                    </div>
                  )}
                </div>

                {/* Remove button below card (Clash Royale style) */}
                {cardName && isRemoveMode && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleCard(cardName);
                    }}
                    className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white text-xs font-bold py-1.5 px-3 rounded-lg shadow-lg shadow-red-500/50 transition-all duration-200 hover:scale-105 z-10 flex items-center justify-center gap-1"
                  >
                    <span className="text-sm">×</span>
                    REMOVE
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {selectedCards.length === MAX_DECK_SIZE && (
          <p className="text-sm text-green-400 mt-2 text-center">
            ✓ Deck is complete!
          </p>
        )}

        {/* Evolution & Hero Counter */}
        <div className="flex gap-4 justify-center mt-4">
          {(() => {
            const evoCount = selectedCards.filter(c => c.includes('-evolution')).length;
            if (evoCount > 0) {
              return (
                <p className={`text-xs text-center ${evoCount >= MAX_EVOLUTION_CARDS ? 'text-amber-400' : 'text-purple-400'}`}>
                  ⚡ {evoCount}/{MAX_EVOLUTION_CARDS} Evolution cards {evoCount >= MAX_EVOLUTION_CARDS && '(Max reached)'}
                </p>
              );
            }
            return null;
          })()}
          {(() => {
            const heroCount = selectedCards.filter(c => c.includes('-hero')).length;
            if (heroCount > 0) {
              return (
                <p className={`text-xs text-center ${heroCount >= MAX_HERO_CARDS ? 'text-amber-400' : 'text-cyan-400'}`}>
                  🦸 {heroCount}/{MAX_HERO_CARDS} Hero cards {heroCount >= MAX_HERO_CARDS && '(Max reached)'}
                </p>
              );
            }
            return null;
          })()}
        </div>
      </div>

      {/* Card Selection */}
      <div>
        <h3 className="text-lg font-bold text-white mb-3 flex items-center">
          <span className="mr-2">📚</span>
          Select Cards
        </h3>

        {/* Search Bar */}
        <div className="mb-4">
          <div className="relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search cards..."
              className="w-full bg-slate-800 border-2 border-slate-700 focus:border-cyan-500 rounded-xl px-4 py-2 pl-10 text-white text-sm transition-colors outline-none"
            />
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg">🔍</span>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {/* Type Filter */}
            <div>
              <label className="block text-xs text-gray-400 mb-1 font-semibold">Type</label>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full bg-slate-800/50 border-2 border-slate-700 focus:border-cyan-500 rounded-lg px-2 py-1.5 text-white text-xs outline-none transition-colors"
              >
                <option value="all">All</option>
                <option value="base">Base Cards</option>
                <option value="evo">Evolutions</option>
                <option value="hero">Heroes</option>
              </select>
            </div>

            {/* Rarity Filter */}
            <div>
              <label className="block text-xs text-gray-400 mb-1 font-semibold">Rarity</label>
              <select
                value={rarityFilter}
                onChange={(e) => setRarityFilter(e.target.value)}
                className="w-full bg-slate-800/50 border-2 border-slate-700 focus:border-cyan-500 rounded-lg px-2 py-1.5 text-white text-xs outline-none transition-colors"
              >
                <option value="all">All</option>
                <option value="common">Common</option>
                <option value="rare">Rare</option>
                <option value="epic">Epic</option>
                <option value="legendary">Legendary</option>
                <option value="champion">Champion</option>
              </select>
            </div>

            {/* Cost Filter */}
            <div>
              <label className="block text-xs text-gray-400 mb-1 font-semibold">Elixir</label>
              <select
                value={costFilter}
                onChange={(e) => setCostFilter(e.target.value)}
                className="w-full bg-slate-800/50 border-2 border-slate-700 focus:border-cyan-500 rounded-lg px-2 py-1.5 text-white text-xs outline-none transition-colors"
              >
                <option value="all">All</option>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(cost => (
                  <option key={cost} value={cost}>{cost}</option>
                ))}
              </select>
            </div>

            {/* Reset Button */}
            <div className="flex items-end">
              <button
                onClick={() => {
                  setSearchTerm('');
                  setTypeFilter('all');
                  setRarityFilter('all');
                  setCostFilter('all');
                }}
                className="w-full bg-slate-700/50 hover:bg-slate-700 border-2 border-slate-600 hover:border-cyan-500 rounded-lg px-2 py-1.5 text-white text-xs font-semibold transition-colors"
              >
                Reset
              </button>
            </div>
          </div>

          <p className="text-center text-gray-500 text-xs mt-2">
            {filteredCards.length} card{filteredCards.length !== 1 ? 's' : ''} found
          </p>
        </div>

        {/* Available Cards Grid */}
        <div className="max-h-96 overflow-y-auto bg-slate-800/30 rounded-xl p-4 border-2 border-slate-700 scrollbar-dark">
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-cyan-500 border-r-transparent mb-3"></div>
              <p className="text-gray-400 text-sm">Loading cards...</p>
            </div>
          ) : (
            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-3">
              {filteredCards.map((card) => {
              const isSelected = selectedCards.includes(card.name);
              const isDeckFull = selectedCards.length >= MAX_DECK_SIZE;
              const isDisabled = !isSelected && isDeckFull;

              return (
                <div
                  key={card.name}
                  id={`deck-card-${card.name}`}
                  onClick={() => !isDisabled && toggleCard(card.name)}
                  className={`aspect-[3/4] rounded-lg border-2 transition-all duration-300 cursor-pointer group relative ${
                    isSelected
                      ? 'border-cyan-500 bg-cyan-900/30 ring-2 ring-cyan-500/50 hover:ring-cyan-400'
                      : isDisabled
                      ? 'border-slate-700 bg-slate-800 opacity-50 cursor-not-allowed'
                      : 'border-slate-600 bg-slate-700 hover:border-cyan-400 hover:scale-110 hover:-translate-y-1'
                  }`}
                  style={{
                    transformStyle: 'preserve-3d',
                  }}
                >
                  {/* Glow effect on hover */}
                  {!isDisabled && (
                    <div className={`absolute -inset-0.5 rounded-lg opacity-0 blur-md transition-all duration-300 -z-10 ${
                      isSelected
                        ? 'bg-gradient-to-r from-cyan-500 to-blue-500 group-hover:opacity-50'
                        : 'bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 group-hover:opacity-40'
                    }`}></div>
                  )}

                  <div className="relative w-full h-full overflow-hidden rounded-md">
                    <img
                      src={getCardImageUrl(card.name, card)}
                      alt={card.displayName}
                      className="w-full h-full object-cover transition-all duration-500 group-hover:scale-110 group-hover:brightness-110"
                      loading="lazy"
                      style={{ imageRendering: 'crisp-edges' }}
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        // Hide the entire card container when image fails to load
                        const cardContainer = target.closest(`#deck-card-${card.name}`) as HTMLElement;
                        if (cardContainer) {
                          cardContainer.style.display = 'none';
                        }
                      }}
                    />

                    {/* Shine effect on hover */}
                    {!isDisabled && (
                      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
                        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/15 to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                      </div>
                    )}

                    {/* Selected checkmark with bounce */}
                    {isSelected && (
                      <div className="absolute top-1 right-1 bg-gradient-to-br from-cyan-400 to-cyan-600 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center shadow-lg shadow-cyan-500/50 animate-bounce-in ring-2 ring-white/30">
                        ✓
                      </div>
                    )}

                    {/* Locked overlay */}
                    {isDisabled && (
                      <div className="absolute inset-0 bg-black/60 rounded-md flex items-center justify-center backdrop-blur-[2px]">
                        <div className="text-center">
                          <span className="text-3xl filter drop-shadow-lg">🔒</span>
                          <p className="text-xs text-gray-400 mt-1 font-bold">FULL</p>
                        </div>
                      </div>
                    )}

                    {/* Card name tooltip on hover */}
                    {!isDisabled && (
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 p-2 transform translate-y-2 group-hover:translate-y-0">
                        <p className="text-xs font-bold text-center text-white truncate drop-shadow">
                          {card.displayName}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {!loading && filteredCards.length === 0 && (
              <div className="col-span-full text-center py-8">
                <div className="text-4xl mb-2">🔍</div>
                <p className="text-gray-400 text-sm">No cards found</p>
              </div>
            )}
          </div>
          )}
        </div>
      </div>

      {/* Info */}
      <div className="bg-slate-800/30 rounded-xl p-3 border border-cyan-500/20">
        <p className="text-xs text-gray-400 text-center mb-2">
          💡 Click on cards to add them to your deck. Click deck cards to show remove button.
        </p>
        <div className="flex gap-3 justify-center text-xs">
          <p className="text-purple-400">
            ⚡ Max 2 evolution cards
          </p>
          <p className="text-cyan-400">
            🦸 Max 2 hero cards
          </p>
        </div>
        <p className="text-xs text-amber-400 text-center mt-2">
          ⚠️ Cannot have base, evolution, and hero versions of the same card
        </p>
      </div>
      </div>
    </>
  );
}
