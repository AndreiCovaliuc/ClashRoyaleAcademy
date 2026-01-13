'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import BackButton from '@/components/BackButton';
import CreateTopicModal from '@/components/CreateTopicModal';
import NotificationBell from '@/components/NotificationBell';

interface ForumTopic {
  id: string;
  title: string;
  author: string;
  authorId: string;
  authorImage?: string;
  authorLevel?: number;
  replies: number;
  views: number;
  likes: number;
  dislikes: number;
  lastActivity: string;
  category: string;
  isPinned?: boolean;
  tags?: string[];
}

export default function ForumPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [memberCount, setMemberCount] = useState(0);
  const [topics, setTopics] = useState<ForumTopic[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${month}/${day}/${year} ${hours}:${minutes}`;
  };

  // Fetch topics from API
  useEffect(() => {
    fetchTopics();
    fetchMemberCount();
  }, [selectedCategory, searchTerm, sortBy]);

  const fetchMemberCount = async () => {
    try {
      const response = await fetch('/api/users/count');
      const data = await response.json();
      if (response.ok) {
        setMemberCount(data.count || 0);
      }
    } catch (error) {
      console.error('Error fetching member count:', error);
    }
  };

  const fetchTopics = async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      // Don't filter by category in API - do it client-side instead
      // This ensures category counts are always accurate
      if (searchTerm) {
        params.append('search', searchTerm);
      }
      if (sortBy) {
        params.append('sortBy', sortBy);
      }

      const response = await fetch(`/api/forum/topics?${params.toString()}`);
      const data = await response.json();

      if (response.ok) {
        setTopics(data.topics || []);
      }
    } catch (error) {
      console.error('Error fetching topics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const categories = [
    { id: 'all', name: 'All Topics', icon: '💬', count: topics.length },
    { id: 'Decks', name: 'Decks', icon: '🎴', count: topics.filter(t => t.category === 'Decks').length },
    { id: 'Strategy', name: 'Strategy', icon: '🎯', count: topics.filter(t => t.category === 'Strategy').length },
    { id: 'Discussions', name: 'Discussions', icon: '🗨️', count: topics.filter(t => t.category === 'Discussions').length },
    { id: 'Tips & Tricks', name: 'Tips & Tricks', icon: '💡', count: topics.filter(t => t.category === 'Tips & Tricks').length },
    { id: 'Updates', name: 'Updates', icon: '📰', count: topics.filter(t => t.category === 'Updates').length },
  ];

  const filteredTopics = topics.filter(topic => {
    const matchesSearch = topic.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         topic.author.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' ||
                           topic.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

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
            <div className="flex items-center justify-between">
              <BackButton />
              <NotificationBell />
            </div>
          </div>
        </div>

        {/* Header */}
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">
                Community Forum
              </h1>
              <p className="text-gray-400 text-sm">
                Join the discussion with {memberCount.toLocaleString()} members
              </p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              disabled={!session}
              className="bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl font-bold transition-all duration-200 shadow-lg shadow-cyan-500/30"
              title={!session ? 'Sign in to create topics' : ''}
            >
              + New Topic
            </button>
          </div>

          {/* Search Bar */}
          <div className="mb-6">
            <div className="relative max-w-2xl">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search topics, users, tags..."
                className="w-full bg-slate-800/50 border-2 border-slate-700 focus:border-cyan-500 rounded-xl px-4 py-3 pl-12 text-white transition-colors outline-none"
              />
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl">🔍</span>
            </div>
          </div>

          {/* Sort Dropdown */}
          <div className="mb-6 flex items-center gap-3">
            <span className="text-gray-400 text-sm font-semibold">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-slate-800/50 border-2 border-slate-700 focus:border-cyan-500 rounded-lg px-4 py-2 text-white transition-colors outline-none cursor-pointer"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="views_desc">Most Views</option>
              <option value="views_asc">Least Views</option>
              <option value="likes_desc">Most Likes</option>
              <option value="likes_asc">Least Likes</option>
              <option value="dislikes_desc">Most Dislikes</option>
              <option value="dislikes_asc">Least Dislikes</option>
            </select>
          </div>

          {/* Categories */}
          <div className="mb-6 overflow-x-auto">
            <div className="flex gap-2 pb-2">
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg whitespace-nowrap transition-all duration-200 ${
                    selectedCategory === category.id
                      ? 'bg-cyan-500 text-white'
                      : 'bg-slate-800/50 text-gray-300 hover:bg-slate-700'
                  }`}
                >
                  <span>{category.icon}</span>
                  <span className="font-semibold">{category.name}</span>
                  <span className="text-xs opacity-75">({category.count})</span>
                </button>
              ))}
            </div>
          </div>

          {/* Topics List */}
          <div className="space-y-3">
            {isLoading ? (
              <div className="text-center py-12">
                <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-cyan-500 border-r-transparent"></div>
                <p className="text-gray-400 mt-4">Loading topics...</p>
              </div>
            ) : filteredTopics.length === 0 ? (
              <div className="text-center py-12">
                <h3 className="text-xl font-bold text-gray-400 mb-2">No topics found</h3>
                <p className="text-gray-500">
                  {searchTerm || selectedCategory !== 'all' ? 'Try adjusting your filters' : 'Be the first to create a topic!'}
                </p>
              </div>
            ) : (
              filteredTopics.map((topic) => (
              <div
                key={topic.id}
                onClick={() => router.push(`/forum/${topic.id}`)}
                className="bg-slate-900/50 backdrop-blur-xl rounded-xl border-2 border-slate-700 hover:border-cyan-500 p-4 sm:p-6 cursor-pointer transition-all duration-200 group"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      {topic.isPinned && (
                        <span className="text-amber-400" title="Pinned">📌</span>
                      )}
                      <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors">
                        {topic.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-3 text-sm text-gray-400 mb-3">
                      <Link href={`/profile/${topic.authorId}`} className="flex items-center gap-1 hover:text-cyan-400 transition-colors">
                        {topic.authorImage ? (
                          <img
                            src={topic.authorImage}
                            alt={topic.author}
                            className="w-6 h-6 rounded-full object-cover"
                          />
                        ) : (
                          <span className="w-6 h-6 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-xs font-bold">
                            {topic.author[0].toUpperCase()}
                          </span>
                        )}
                        {topic.author}
                      </Link>
                      <span>•</span>
                      <span className="text-purple-400">{topic.category}</span>
                      <span>•</span>
                      <span>{formatDate(topic.lastActivity)}</span>
                    </div>

                    {topic.tags && (
                      <div className="flex flex-wrap gap-2">
                        {topic.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-1 bg-slate-800 rounded text-xs text-cyan-400 border border-cyan-500/30"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col items-center gap-3 text-center">
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex flex-col">
                        <span className="text-xl font-bold text-cyan-400">{topic.replies}</span>
                        <span className="text-xs text-gray-500">replies</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xl font-bold text-purple-400">{topic.views}</span>
                        <span className="text-xs text-gray-500">views</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xl font-bold text-green-400">{topic.likes}</span>
                        <span className="text-xs text-gray-500">👍</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xl font-bold text-red-400">{topic.dislikes}</span>
                        <span className="text-xs text-gray-500">👎</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
            )}
          </div>

          {/* Forum Stats */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-slate-900/50 backdrop-blur-xl rounded-xl border border-cyan-500/20 p-4 text-center">
              <div className="text-3xl font-bold text-cyan-400 mb-1">{topics.length}</div>
              <div className="text-sm text-gray-400">Total Topics</div>
            </div>
            <div className="bg-slate-900/50 backdrop-blur-xl rounded-xl border border-purple-500/20 p-4 text-center">
              <div className="text-3xl font-bold text-purple-400 mb-1">
                {topics.reduce((sum, t) => sum + t.replies, 0)}
              </div>
              <div className="text-sm text-gray-400">Total Replies</div>
            </div>
            <div className="bg-slate-900/50 backdrop-blur-xl rounded-xl border border-amber-500/20 p-4 text-center">
              <div className="text-3xl font-bold text-amber-400 mb-1">{memberCount.toLocaleString()}</div>
              <div className="text-sm text-gray-400">Active Members</div>
            </div>
          </div>
        </div>
      </div>

      {/* Create Topic Modal */}
      <CreateTopicModal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          fetchTopics(); // Refresh topics after creating
        }}
      />
    </div>
  );
}
