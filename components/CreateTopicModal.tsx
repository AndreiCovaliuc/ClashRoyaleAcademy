'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import DeckBuilder from './DeckBuilder';

interface CreateTopicModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CreateTopicModal({ isOpen, onClose }: CreateTopicModalProps) {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('Discussions');
  const [tags, setTags] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showDeckBuilder, setShowDeckBuilder] = useState(false);
  const [selectedDeck, setSelectedDeck] = useState<string[]>([]);
  const [attachments, setAttachments] = useState<Array<{ type: string; data: string; name: string }>>([]);

  const categories = [
    'Decks',
    'Strategy',
    'Discussions',
    'Tips & Tricks',
    'Updates',
  ];

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newAttachments: Array<{ type: string; data: string; name: string }> = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      // Validate file type (images and videos only)
      if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
        setError('Only image and video files are allowed');
        continue;
      }

      // Validate file size (max 5MB for images, 20MB for videos)
      const maxSize = file.type.startsWith('image/') ? 5 * 1024 * 1024 : 20 * 1024 * 1024;
      if (file.size > maxSize) {
        setError(`File ${file.name} is too large. Max size: ${file.type.startsWith('image/') ? '5MB' : '20MB'}`);
        continue;
      }

      // Convert to base64
      const reader = new FileReader();
      await new Promise<void>((resolve) => {
        reader.onload = (event) => {
          if (event.target?.result) {
            newAttachments.push({
              type: file.type,
              data: event.target.result as string,
              name: file.name,
            });
          }
          resolve();
        };
        reader.readAsDataURL(file);
      });
    }

    setAttachments([...attachments, ...newAttachments]);
    setError('');
  };

  const removeAttachment = (index: number) => {
    setAttachments(attachments.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validate deck - if started but not complete, show error
    if (selectedDeck.length > 0 && selectedDeck.length < 8) {
      setError(`Deck is incomplete. You have ${selectedDeck.length}/8 cards. Please complete your deck or remove all cards to continue.`);
      return;
    }

    setIsSubmitting(true);

    try {
      const tagsArray = tags
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0);

      const response = await fetch('/api/forum/topics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title,
          content,
          category,
          tags: tagsArray,
          deck: selectedDeck.length === 8 ? { cards: selectedDeck } : null,
          attachments: attachments.length > 0 ? attachments : null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create topic');
      }

      // Reset form
      setTitle('');
      setContent('');
      setCategory('Discussions');
      setTags('');
      setSelectedDeck([]);
      setAttachments([]);
      setShowDeckBuilder(false);

      // Close modal (this will trigger fetchTopics in parent)
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to create topic');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      ></div>

      {/* Modal */}
      <div className="relative bg-slate-900 rounded-2xl border-2 border-cyan-500/30 max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl shadow-cyan-500/20 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-slate-800 [&::-webkit-scrollbar-thumb]:bg-cyan-500/50 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:hover:bg-cyan-500">
        {/* Header */}
        <div className="sticky top-0 bg-slate-900 border-b border-cyan-500/20 p-6 flex items-center justify-between">
          <h2 className="text-2xl font-black text-white">Create New Topic</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-800 hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-all duration-200 border border-slate-700 hover:border-red-500/50"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-500/20 border border-red-500 rounded-lg p-3 text-red-300 text-sm">
              {error}
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-sm font-bold text-gray-300 mb-2">
              Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What's your topic about?"
              required
              maxLength={150}
              className="w-full bg-slate-800 border-2 border-slate-700 focus:border-cyan-500 rounded-xl px-4 py-3 text-white transition-colors outline-none"
            />
            <p className="text-xs text-gray-500 mt-1">
              {title.length}/150 characters
            </p>
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-bold text-gray-300 mb-2">
              Category *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
              className="w-full bg-slate-800 border-2 border-slate-700 focus:border-cyan-500 rounded-xl px-4 py-3 text-white transition-colors outline-none"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Content */}
          <div>
            <label className="block text-sm font-bold text-gray-300 mb-2">
              Content *
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Share your thoughts, strategies, or questions..."
              required
              rows={8}
              className="w-full bg-slate-800 border-2 border-slate-700 focus:border-cyan-500 rounded-xl px-4 py-3 text-white transition-colors outline-none resize-none"
            />
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-bold text-gray-300 mb-2">
              Tags (optional)
            </label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="Enter tags separated by commas (e.g., hog-rider, cycle, meta)"
              className="w-full bg-slate-800 border-2 border-slate-700 focus:border-cyan-500 rounded-xl px-4 py-3 text-white transition-colors outline-none"
            />
            <p className="text-xs text-gray-500 mt-1">
              Separate tags with commas
            </p>
          </div>

          {/* Deck Sharing */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-bold text-gray-300">
                Share a Deck (optional)
              </label>
              <button
                type="button"
                onClick={() => setShowDeckBuilder(!showDeckBuilder)}
                className="text-sm text-cyan-400 hover:text-cyan-300 transition-colors"
              >
                {showDeckBuilder ? '− Hide Deck Builder' : '+ Add Deck'}
              </button>
            </div>
            {showDeckBuilder && (
              <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-700">
                <DeckBuilder
                  initialDeck={selectedDeck}
                  onDeckChange={(deck) => setSelectedDeck(deck)}
                />
                {selectedDeck.length > 0 && selectedDeck.length < 8 && (
                  <p className="text-xs text-amber-400 mt-2">
                    ⚠️ Complete your deck (8 cards) to include it in your post
                  </p>
                )}
                {selectedDeck.length === 8 && (
                  <p className="text-xs text-green-400 mt-2">
                    ✓ Deck complete! It will be included in your post
                  </p>
                )}
              </div>
            )}
          </div>

          {/* File Attachments */}
          <div>
            <label className="block text-sm font-bold text-gray-300 mb-2">
              Attachments (optional)
            </label>
            <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-700">
              <input
                type="file"
                accept="image/*,video/*"
                multiple
                onChange={handleFileUpload}
                className="hidden"
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
                className="flex items-center justify-center gap-2 px-4 py-3 bg-slate-800 hover:bg-slate-700 border-2 border-dashed border-slate-600 hover:border-cyan-500 rounded-lg cursor-pointer transition-all duration-200"
              >
                <span className="text-xl">📎</span>
                <span className="text-gray-300">Upload Images or Videos</span>
              </label>
              <p className="text-xs text-gray-500 mt-2">
                Max size: 5MB for images, 20MB for videos
              </p>

              {/* Display uploaded files */}
              {attachments.length > 0 && (
                <div className="mt-4 space-y-2">
                  {attachments.map((attachment, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between bg-slate-800 rounded-lg p-2"
                    >
                      <div className="flex items-center gap-2">
                        {attachment.type.startsWith('image/') ? (
                          <img
                            src={attachment.data}
                            alt={attachment.name}
                            className="w-12 h-12 object-cover rounded"
                          />
                        ) : (
                          <span className="text-2xl">🎥</span>
                        )}
                        <span className="text-sm text-gray-300 truncate max-w-xs">
                          {attachment.name}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeAttachment(index)}
                        className="text-red-400 hover:text-red-300 transition-colors"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-slate-800 hover:bg-slate-700 text-white px-6 py-3 rounded-xl font-bold transition-all duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl font-bold transition-all duration-200 shadow-lg shadow-cyan-500/30"
            >
              {isSubmitting ? 'Creating...' : 'Create Topic'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
