'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Avatar from '@/components/Avatar';
import ProfileEditModal from '@/components/ProfileEditModal';
import BackButton from '@/components/BackButton';
import { getCardImageUrl } from '@/data/cards';
import { useCards } from '@/hooks/useCards';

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

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { cards } = useCards();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Parse deck from JSON string
  const parseDeck = (deckString: string | null): string[] => {
    if (!deckString) return [];
    try {
      const parsed = JSON.parse(deckString);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const getCardDisplayName = (cardName: string) => {
    return cards.find(c => c.name === cardName)?.displayName || cardName;
  };

  const getCardData = (cardName: string) => {
    return cards.find(c => c.name === cardName);
  };

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
  }, [status, router]);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch('/api/profile');
        if (response.ok) {
          const data = await response.json();
          setProfile(data.user);
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      } finally {
        setLoading(false);
      }
    };

    if (session) {
      fetchProfile();
    }
  }, [session]);

  const handleProfileUpdate = (updatedProfile: UserProfile) => {
    setProfile(updatedProfile);
  };

  if (loading || status === 'loading') {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="text-2xl font-bold text-cyan-400">Loading Profile...</div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return null;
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

        {/* Profile Content */}
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          {/* Banner */}
          <div className="relative h-32 sm:h-40 bg-gradient-to-r from-cyan-900/50 to-purple-900/50 rounded-t-2xl overflow-hidden border-2 border-cyan-500/30">
            {profile.banner ? (
              <Image
                src={profile.banner}
                alt="Banner"
                fill
                className="object-cover"
                unoptimized
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-6xl opacity-30">⚔️</div>
              </div>
            )}
          </div>

          {/* Profile Card */}
          <div className="bg-slate-900/50 backdrop-blur-xl rounded-b-2xl shadow-2xl border-2 border-t-0 border-cyan-500/30 p-4 sm:p-6">
            {/* Profile Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 -mt-12 sm:-mt-16 mb-4">
              {/* Avatar */}
              <div className="relative">
                <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-slate-900 overflow-hidden bg-slate-800 shadow-xl">
                  {profile.image ? (
                    <Avatar
                      src={profile.image}
                      alt={profile.name || 'User'}
                      size={128}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-6xl bg-gradient-to-br from-cyan-500 to-purple-600">
                      {profile.name?.[0]?.toUpperCase() || '?'}
                    </div>
                  )}
                </div>
                <div className="absolute -bottom-2 -right-2 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-full px-3 py-1 text-sm font-bold border-2 border-slate-900">
                  Lv {profile.level}
                </div>
              </div>

              {/* Name and Title */}
              <div className="flex-1">
                <h1 className="text-2xl sm:text-3xl font-black text-white mb-1">{profile.name || 'Warrior'}</h1>
                {profile.displayTitle && (
                  <div className="inline-flex items-center space-x-1 bg-amber-500/20 px-3 py-1 rounded-full border border-amber-500/30 mb-1 text-sm">
                    <span>👑</span>
                    <span className="text-amber-400 font-semibold">{profile.displayTitle}</span>
                  </div>
                )}
                <div className="text-gray-400 text-xs">Member since {new Date(profile.createdAt).toLocaleDateString()}</div>
              </div>

              {/* Edit Button */}
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="bg-gradient-to-r from-cyan-500 to-purple-600 hover:shadow-lg hover:shadow-cyan-500/50 text-white px-4 py-2 rounded-xl font-bold transition-all duration-200 hover:scale-105 text-sm"
              >
                Edit Profile
              </button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
              <div className="bg-slate-800/50 rounded-xl p-4 border border-cyan-500/20 text-center">
                <div className="text-3xl font-black text-cyan-400">{profile.xp}</div>
                <div className="text-gray-400 text-sm">Total XP</div>
              </div>
              <div className="bg-slate-800/50 rounded-xl p-4 border border-purple-500/20 text-center">
                <div className="text-3xl font-black text-purple-400">{profile.progress.length}</div>
                <div className="text-gray-400 text-sm">Lessons Done</div>
              </div>
              <div className="bg-slate-800/50 rounded-xl p-4 border border-pink-500/20 text-center">
                <div className="text-3xl font-black text-pink-400">{profile.streak}</div>
                <div className="text-gray-400 text-sm">Day Streak</div>
              </div>
              <div className="bg-slate-800/50 rounded-xl p-4 border border-amber-500/20 text-center">
                <div className="text-3xl font-black text-amber-400">{profile.earnedTitles.length}</div>
                <div className="text-gray-400 text-sm">Titles Earned</div>
              </div>
            </div>

            {/* Bio */}
            {profile.bio && (
              <div className="mb-4">
                <h2 className="text-lg font-bold text-white mb-2 flex items-center">
                  <span className="mr-2">📖</span>
                  About Me
                </h2>
                <div className="bg-slate-800/50 rounded-xl p-3 border border-cyan-500/20">
                  <p className="text-gray-300 leading-relaxed text-sm">{profile.bio}</p>
                </div>
              </div>
            )}

            {/* Favorite Deck */}
            {profile.favoriteDeck && parseDeck(profile.favoriteDeck).length > 0 && (
              <div className="mb-4">
                <h2 className="text-lg font-bold text-white mb-2">
                  Favorite Deck
                </h2>
                <div className="bg-slate-800/50 rounded-xl p-3 border border-purple-500/20">
                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                    {parseDeck(profile.favoriteDeck).map((cardName, index) => (
                      <div
                        key={index}
                        className="aspect-[3/4] rounded-lg border-2 border-purple-500/50 overflow-hidden bg-slate-700 hover:scale-105 transition-transform"
                      >
                        <img
                          src={getCardImageUrl(cardName, getCardData(cardName))}
                          alt={getCardDisplayName(cardName)}
                          className="w-full h-full object-cover"
                          loading="lazy"
                          style={{ imageRendering: 'crisp-edges' }}
                          title={getCardDisplayName(cardName)}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Earned Titles */}
            {profile.earnedTitles.length > 0 && (
              <div>
                <h2 className="text-lg font-bold text-white mb-2">
                  Earned Titles
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {profile.earnedTitles.map((earnedTitle) => (
                    <div
                      key={earnedTitle.title.id}
                      className="bg-slate-800/50 rounded-xl p-3 border border-amber-500/20 flex items-center space-x-2"
                    >
                      <span className="text-xl">{earnedTitle.title.icon || '🏅'}</span>
                      <span className="text-amber-400 font-semibold text-sm">{earnedTitle.title.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {isEditModalOpen && (
        <ProfileEditModal
          profile={profile}
          onClose={() => setIsEditModalOpen(false)}
          onUpdate={handleProfileUpdate}
        />
      )}
    </div>
  );
}
