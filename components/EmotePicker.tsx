'use client';

import { useState, useEffect, useRef } from 'react';
import { emotes, emoteCategories, emotesByCategory, Emote } from '@/data/emotes';

interface EmotePickerProps {
  onSelect: (emote: Emote) => void;
  onClose: () => void;
}

export default function EmotePicker({ onSelect, onClose }: EmotePickerProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredEmotes, setFilteredEmotes] = useState<Emote[]>(emotes);
  const pickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Filter emotes based on search and category
    let filtered = emotes;

    // Filter by category
    if (selectedCategory !== 'All') {
      filtered = filtered.filter(e => e.category === selectedCategory);
    }

    // Filter by search term
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        e =>
          e.displayName.toLowerCase().includes(term) ||
          e.category.toLowerCase().includes(term)
      );
    }

    setFilteredEmotes(filtered);
  }, [selectedCategory, searchTerm]);

  useEffect(() => {
    // Close picker when clicking outside
    function handleClickOutside(event: MouseEvent) {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        onClose();
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  const handleEmoteClick = (emote: Emote) => {
    onSelect(emote);
    onClose();
  };

  return (
    <div
      ref={pickerRef}
      className="absolute bottom-full right-0 mb-2 w-96 bg-slate-900 border-2 border-cyan-500/30 rounded-2xl shadow-2xl shadow-cyan-500/20 overflow-hidden z-50"
    >
      {/* Header */}
      <div className="p-4 border-b border-cyan-500/20">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-bold text-cyan-400">Pick an Emote</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Search */}
        <input
          type="text"
          placeholder="Search emotes..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-3 py-2 bg-slate-800 border border-cyan-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
        />
      </div>

      {/* Categories */}
      <div className="px-4 py-2 border-b border-cyan-500/20 overflow-x-auto">
        <div className="flex space-x-2">
          <button
            onClick={() => setSelectedCategory('All')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              selectedCategory === 'All'
                ? 'bg-cyan-500 text-white'
                : 'bg-slate-800 text-gray-400 hover:text-white'
            }`}
          >
            All
          </button>
          {emoteCategories.slice(0, 20).map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === category
                  ? 'bg-cyan-500 text-white'
                  : 'bg-slate-800 text-gray-400 hover:text-white'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Emotes Grid */}
      <div className="h-80 overflow-y-auto p-4">
        {filteredEmotes.length > 0 ? (
          <div className="grid grid-cols-6 gap-2">
            {filteredEmotes.map((emote) => (
              <button
                key={emote.id}
                onClick={() => handleEmoteClick(emote)}
                className="aspect-square rounded-lg bg-slate-800/50 hover:bg-slate-700 border border-slate-700 hover:border-cyan-500/50 transition-all hover:scale-110 p-1 group relative"
                title={emote.displayName}
              >
                <img
                  src={emote.path}
                  alt={emote.displayName}
                  className="w-full h-full object-contain"
                  style={{ imageRendering: 'crisp-edges' }}
                />
                {/* Tooltip on hover */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-950 text-white text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-10">
                  {emote.displayName}
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <span className="text-4xl mb-2">🔍</span>
            <p>No emotes found</p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-2 border-t border-cyan-500/20 text-xs text-gray-500 text-center">
        {filteredEmotes.length} emote{filteredEmotes.length !== 1 ? 's' : ''}
      </div>

      {/* Custom scrollbar */}
      <style jsx>{`
        .overflow-y-auto::-webkit-scrollbar {
          width: 8px;
        }
        .overflow-y-auto::-webkit-scrollbar-track {
          background: rgb(15 23 42);
        }
        .overflow-y-auto::-webkit-scrollbar-thumb {
          background: rgba(6, 182, 212, 0.5);
          border-radius: 4px;
        }
        .overflow-y-auto::-webkit-scrollbar-thumb:hover {
          background: rgba(6, 182, 212, 0.7);
        }
      `}</style>
    </div>
  );
}
