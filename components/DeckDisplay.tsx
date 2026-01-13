'use client';

import { getCardImageUrl } from '@/data/cards';
import { useCards } from '@/hooks/useCards';

interface DeckDisplayProps {
  deck: {
    cards: string[];
  };
  compact?: boolean;
}

export default function DeckDisplay({ deck, compact = false }: DeckDisplayProps) {
  const { cards } = useCards();

  if (!deck || !deck.cards || deck.cards.length === 0) {
    return null;
  }

  // Helper function to find card data by name
  const getCardData = (cardName: string) => {
    return cards.find(card => card.name === cardName);
  };

  return (
    <div className={`bg-slate-800/30 rounded-xl p-4 border border-purple-500/30 ${compact ? '' : 'mt-4'}`}>
      <div className="flex items-center gap-2 mb-3">
        <span className="text-lg">🃏</span>
        <h4 className="font-bold text-purple-400">Shared Deck</h4>
      </div>
      <div className={`grid ${compact ? 'grid-cols-8' : 'grid-cols-4 sm:grid-cols-8'} gap-3`}>
        {deck.cards.map((cardName, index) => {
          const cardData = getCardData(cardName);
          return (
            <div
              key={index}
              id={`display-card-${cardName}-${index}`}
              className={`relative ${compact ? 'aspect-square' : 'aspect-[3/4]'} rounded-lg border-2 border-purple-500/50 overflow-hidden bg-slate-900 transition-all duration-300 cursor-pointer group`}
              title={cardData?.displayName || cardName}
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Animated glow effect */}
              <div className="absolute -inset-1 bg-gradient-to-r from-purple-500 via-pink-500 to-purple-500 rounded-lg opacity-0 group-hover:opacity-40 blur-lg transition-all duration-500 -z-10 animate-gradient"></div>

              {/* Card container with 3D transform */}
              <div className="relative w-full h-full transform-gpu transition-all duration-500 group-hover:scale-110 group-hover:-rotate-2">
                <img
                  src={getCardImageUrl(cardName, cardData)}
                  alt={cardData?.displayName || cardName}
                  className="w-full h-full object-cover transform transition-all duration-700 group-hover:scale-105 group-hover:brightness-125"
                  loading="lazy"
                  style={{ imageRendering: 'crisp-edges' }}
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    // Hide the entire card container when image fails to load
                    const cardContainer = target.closest(`#display-card-${cardName}-${index}`) as HTMLElement;
                    if (cardContainer) {
                      cardContainer.style.display = 'none';
                    }
                  }}
                />

                {/* Shimmer sweep effect */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                </div>

                {/* Floating particles */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                  <div className="absolute top-2 right-2 w-1.5 h-1.5 bg-purple-400 rounded-full animate-ping"></div>
                  <div className="absolute bottom-3 left-2 w-1 h-1 bg-pink-400 rounded-full animate-ping" style={{ animationDelay: '0.15s' }}></div>
                  <div className="absolute top-1/2 right-3 w-1 h-1 bg-purple-300 rounded-full animate-ping" style={{ animationDelay: '0.3s' }}></div>
                </div>

                {/* Card info overlay on hover */}
                <div className="absolute inset-0 bg-gradient-to-t from-purple-900/95 via-purple-800/70 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-end p-2">
                  <div className="transform transition-all duration-300 translate-y-4 group-hover:translate-y-0">
                    <p className="text-xs font-bold text-white text-center drop-shadow-lg line-clamp-2">
                      {cardData?.displayName || cardName}
                    </p>
                    {cardData?.elixirCost && (
                      <div className="flex items-center justify-center gap-1 mt-1">
                        <span className="text-purple-300 text-xs">⚡</span>
                        <span className="text-xs font-bold text-purple-200">{cardData.elixirCost}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Card position indicator */}
                <div className="absolute top-1 left-1 bg-purple-900/80 backdrop-blur-sm rounded px-1.5 py-0.5 opacity-0 group-hover:opacity-100 transition-all duration-300">
                  <span className="text-[10px] font-bold text-purple-200">#{index + 1}</span>
                </div>

                {/* Pulse ring on hover */}
                <div className="absolute inset-0 border-2 border-purple-400 rounded-lg opacity-0 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500"></div>
              </div>
            </div>
          );
        })}
      </div>
      {!compact && (
        <p className="text-xs text-purple-400/60 mt-3 text-center animate-pulse-slow">
          ✨ Hover over cards to see details
        </p>
      )}
    </div>
  );
}
