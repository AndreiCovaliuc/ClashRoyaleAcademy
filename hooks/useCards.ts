import { useState, useEffect } from 'react';
import { CardData, cards as staticCards } from '@/data/cards';

interface UseCardsResult {
  cards: CardData[];
  loading: boolean;
  error: string | null;
  isFromApi: boolean;
}

export function useCards(): UseCardsResult {
  const [cards, setCards] = useState<CardData[]>(staticCards);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isFromApi, setIsFromApi] = useState(false);

  useEffect(() => {
    const fetchCards = async () => {
      setLoading(true);
      try {
        const response = await fetch('/api/cards');
        const data = await response.json();

        if (data.cards && data.cards.length > 0) {
          setCards(data.cards);
          setIsFromApi(!data.fallback);
          setError(null);
        } else {
          // Use static fallback
          setCards(staticCards);
          setIsFromApi(false);
          setError(data.error || null);
        }
      } catch (err) {
        console.error('Failed to fetch cards:', err);
        setCards(staticCards);
        setIsFromApi(false);
        setError(err instanceof Error ? err.message : 'Failed to fetch cards');
      } finally {
        setLoading(false);
      }
    };

    fetchCards();
  }, []);

  return { cards, loading, error, isFromApi };
}
