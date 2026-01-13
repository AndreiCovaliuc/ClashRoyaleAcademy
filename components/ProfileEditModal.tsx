'use client';

import { useState } from 'react';
import Image from 'next/image';
import Avatar from './Avatar';
import DeckBuilder from './DeckBuilder';
import { cards, getCardImageUrl } from '@/data/cards';

interface UserProfile {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
  banner: string | null;
  displayTitle: string | null;
  favoriteDeck: string | null;
  bio: string | null;
  xp: number;
  level: number;
  streak: number;
  createdAt: string;
  earnedTitles: Array<{
    title: {
      id: string;
      name: string;
      icon: string | null;
    };
  }>;
  progress: Array<{ id: string }>;
}

interface ProfileEditModalProps {
  profile: UserProfile;
  onClose: () => void;
  onUpdate: (updatedProfile: UserProfile) => void;
}

export default function ProfileEditModal({ profile, onClose, onUpdate }: ProfileEditModalProps) {
  // Parse favoriteDeck from JSON string to array
  const parseDeck = (deckString: string | null): string[] => {
    if (!deckString) return [];
    try {
      const parsed = JSON.parse(deckString);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const [formData, setFormData] = useState({
    name: profile.name || '',
    image: profile.image || '',
    banner: profile.banner || '',
    displayTitle: profile.displayTitle || '',
    favoriteDeck: profile.favoriteDeck || '',
    bio: profile.bio || '',
  });
  const [deckCards, setDeckCards] = useState<string[]>(parseDeck(profile.favoriteDeck));
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [avatarTab, setAvatarTab] = useState<'upload' | 'card'>('upload');
  const [cardSearch, setCardSearch] = useState('');

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'banner') => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image size must be less than 5MB');
      return;
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file');
      return;
    }

    if (type === 'image') setUploadingImage(true);
    else setUploadingBanner(true);

    try {
      // Convert to base64
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        if (type === 'image') {
          setFormData({ ...formData, image: base64String });
        } else {
          setFormData({ ...formData, banner: base64String });
        }
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Failed to upload image');
    } finally {
      if (type === 'image') setUploadingImage(false);
      else setUploadingBanner(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          favoriteDeck: JSON.stringify(deckCards),
        }),
      });

      if (response.ok) {
        const data = await response.json();
        onUpdate({ ...profile, ...data.user });
        onClose();
      } else {
        console.error('Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-slate-900 rounded-3xl shadow-2xl border-2 border-cyan-500/30 max-w-2xl w-full max-h-[90vh] overflow-y-auto scrollbar-dark">
        {/* Header */}
        <div className="sticky top-0 bg-slate-900/95 backdrop-blur-xl border-b border-cyan-500/30 p-6 flex items-center justify-between z-10">
          <h2 className="text-2xl font-black text-white flex items-center">
            <span className="mr-2">✏️</span>
            Edit Profile
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors text-2xl hover:scale-110 duration-200"
          >
            ×
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Name */}
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">
              Display Name
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full bg-slate-800 border-2 border-slate-700 focus:border-cyan-500 rounded-xl px-4 py-3 text-white transition-colors outline-none"
              placeholder="Enter your name"
            />
          </div>

          {/* Profile Image Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">
              Profile Image
            </label>

            {/* Tabs */}
            <div className="flex gap-2 mb-4">
              <button
                type="button"
                onClick={() => setAvatarTab('upload')}
                className={`flex-1 px-4 py-2 rounded-lg font-semibold transition-all ${
                  avatarTab === 'upload'
                    ? 'bg-cyan-500 text-white'
                    : 'bg-slate-800 text-gray-400 hover:text-white'
                }`}
              >
                📁 Upload
              </button>
              <button
                type="button"
                onClick={() => setAvatarTab('card')}
                className={`flex-1 px-4 py-2 rounded-lg font-semibold transition-all ${
                  avatarTab === 'card'
                    ? 'bg-cyan-500 text-white'
                    : 'bg-slate-800 text-gray-400 hover:text-white'
                }`}
              >
                🎴 Card Avatar
              </button>
            </div>

            {/* Upload Tab */}
            {avatarTab === 'upload' && (
              <div className="space-y-3">
                <label className="cursor-pointer block">
                  <div className="flex items-center justify-center space-x-2 bg-gradient-to-r from-cyan-500/20 to-purple-600/20 hover:from-cyan-500/30 hover:to-purple-600/30 border-2 border-cyan-500/30 hover:border-cyan-500 rounded-xl px-4 py-3 transition-all">
                    <span className="text-xl">{uploadingImage ? '⏳' : '📁'}</span>
                    <span className="font-semibold text-cyan-400">
                      {uploadingImage ? 'Uploading...' : 'Upload Custom Image'}
                    </span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, 'image')}
                    className="hidden"
                    disabled={uploadingImage}
                  />
                </label>
                <div className="flex justify-center">
                  {formData.image ? (
                    <Avatar
                      src={formData.image}
                      alt="Preview"
                      size={96}
                      className="w-24 h-24 rounded-full object-cover border-2 border-cyan-500"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full border-2 border-slate-500 bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-6xl font-bold" style={{ fontFamily: 'Clash' }}>
                      {formData.name?.[0]?.toUpperCase() || '?'}
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-500 text-center">
                  {formData.image ? 'Custom image uploaded' : 'Using default picture'}
                </p>
              </div>
            )}

            {/* Card Avatar Tab */}
            {avatarTab === 'card' && (
              <div className="space-y-3">
                {/* Search */}
                <input
                  type="text"
                  value={cardSearch}
                  onChange={(e) => setCardSearch(e.target.value)}
                  placeholder="Search cards..."
                  className="w-full bg-slate-800 border-2 border-slate-700 focus:border-cyan-500 rounded-lg px-3 py-2 text-white text-sm outline-none transition-colors"
                />

                {/* Card Grid */}
                <div className="max-h-64 overflow-y-auto bg-slate-800/50 rounded-lg p-3 border-2 border-slate-700 scrollbar-dark">
                  <div className="grid grid-cols-4 gap-2">
                    {cards
                      .filter(card => card.displayName.toLowerCase().includes(cardSearch.toLowerCase()))
                      .map((card) => (
                        <button
                          key={card.name}
                          id={`profile-card-${card.name}`}
                          type="button"
                          onClick={() => setFormData({ ...formData, image: getCardImageUrl(card.name, card) })}
                          className={`aspect-[3/4] rounded-lg overflow-hidden border-2 transition-all duration-200 hover:scale-110 hover:-translate-y-1 group relative ${
                            formData.image === getCardImageUrl(card.name, card)
                              ? 'border-cyan-500 shadow-lg shadow-cyan-500/50 ring-2 ring-cyan-500/30'
                              : 'border-slate-600 hover:border-cyan-400'
                          }`}
                        >
                          <img
                            src={getCardImageUrl(card.name, card)}
                            alt={card.displayName}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                            style={{ imageRendering: 'crisp-edges' }}
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              // Hide the entire card container when image fails to load
                              const cardContainer = target.closest(`#profile-card-${card.name}`) as HTMLElement;
                              if (cardContainer) {
                                cardContainer.style.display = 'none';
                              }
                            }}
                          />
                          {formData.image === getCardImageUrl(card.name, card) && (
                            <div className="absolute top-1 right-1 bg-cyan-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center shadow-lg">
                              ✓
                            </div>
                          )}
                        </button>
                      ))}
                  </div>
                </div>

                {/* Preview */}
                <div className="flex justify-center">
                  {formData.image ? (
                    <Avatar
                      src={formData.image}
                      alt="Preview"
                      size={96}
                      className="w-24 h-24 rounded-full object-cover border-2 border-cyan-500"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full border-2 border-slate-500 bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-6xl font-bold" style={{ fontFamily: 'Clash' }}>
                      {formData.name?.[0]?.toUpperCase() || '?'}
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-500 text-center">
                  {formData.image?.includes('clashroyale.com') || formData.image?.includes('jsdelivr.net')
                    ? 'Card avatar selected'
                    : 'Select a card above'}
                </p>
              </div>
            )}
          </div>

          {/* Banner Image Upload */}
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">
              Banner Image
            </label>
            <div className="space-y-3">
              {/* Upload Button */}
              <label className="cursor-pointer block">
                <div className="flex items-center justify-center space-x-2 bg-gradient-to-r from-purple-500/20 to-pink-600/20 hover:from-purple-500/30 hover:to-pink-600/30 border-2 border-purple-500/30 hover:border-purple-500 rounded-xl px-4 py-3 transition-all">
                  <span className="text-xl">{uploadingBanner ? '⏳' : '🖼️'}</span>
                  <span className="font-semibold text-purple-400">
                    {uploadingBanner ? 'Uploading...' : 'Upload Banner Image'}
                  </span>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, 'banner')}
                  className="hidden"
                  disabled={uploadingBanner}
                />
              </label>
              {/* Preview */}
              {formData.banner && (
                <div className="relative mt-2 h-32 w-full rounded-xl overflow-hidden border-2 border-purple-500 shadow-lg shadow-purple-500/20">
                  <Image
                    src={formData.banner}
                    alt="Banner Preview"
                    fill
                    className="object-cover"
                    unoptimized
                  />
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, banner: '' })}
                    className="absolute top-2 right-2 bg-red-600 hover:bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold shadow-lg transition-all hover:scale-110"
                  >
                    ×
                  </button>
                </div>
              )}
              <p className="text-xs text-gray-500 text-center">
                {formData.banner ? 'Banner uploaded successfully' : 'No banner set (recommended 1200x300)'}
              </p>
            </div>
          </div>

          {/* Display Title */}
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">
              Display Title
            </label>
            <select
              value={formData.displayTitle}
              onChange={(e) => setFormData({ ...formData, displayTitle: e.target.value })}
              className="w-full bg-slate-800 border-2 border-slate-700 focus:border-cyan-500 rounded-xl px-4 py-3 text-white transition-colors outline-none"
            >
              <option value="">None</option>
              {profile.earnedTitles.map((earnedTitle) => (
                <option key={earnedTitle.title.id} value={earnedTitle.title.name}>
                  {earnedTitle.title.icon} {earnedTitle.title.name}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-gray-500">
              Select from titles you've earned
            </p>
          </div>

          {/* Favorite Deck */}
          <div className="pb-12">
            <label className="block text-sm font-semibold text-gray-300 mb-3">
              Favorite Deck
            </label>
            <DeckBuilder
              initialDeck={deckCards}
              onDeckChange={setDeckCards}
            />
          </div>

          {/* Bio */}
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">
              Bio
            </label>
            <textarea
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              rows={4}
              maxLength={500}
              className="w-full bg-slate-800 border-2 border-slate-700 focus:border-cyan-500 rounded-xl px-4 py-3 text-white transition-colors outline-none resize-none"
              placeholder="Tell us about yourself..."
            />
            <p className="mt-1 text-xs text-gray-500">
              {formData.bio.length}/500 characters
            </p>
          </div>

          {/* Buttons */}
          <div className="sticky bottom-0 bg-slate-900/95 backdrop-blur-xl border-t border-cyan-500/30 p-6 -mx-6 -mb-6 mt-8 flex gap-3 z-10">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-slate-800 hover:bg-slate-700 text-white px-6 py-3 rounded-xl font-bold transition-all duration-200 hover:scale-105"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 hover:shadow-2xl hover:shadow-cyan-500/50 text-white px-6 py-3 rounded-xl font-bold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105"
            >
              {saving ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="animate-spin">⏳</span> Saving...
                </span>
              ) : (
                'Save Changes'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
