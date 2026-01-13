'use client';

import { use, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import Avatar from '@/components/Avatar';
import BackButton from '@/components/BackButton';
import DeckDisplay from '@/components/DeckDisplay';
import EmotePicker from '@/components/EmotePicker';
import { Emote, emotes } from '@/data/emotes';

interface Author {
  id: string;
  name: string;
  image?: string;
  level?: number;
  displayTitle?: string;
}

interface Attachment {
  type: string;
  data: string;
  name: string;
}

interface Reaction {
  emoteId: string;
  count: number;
  users: {
    id: string;
    name: string;
    image?: string;
  }[];
}

interface Reply {
  id: string;
  content: string;
  author: Author;
  createdAt: string;
  likes: { userId: string }[];
  dislikes: { userId: string }[];
  attachments?: Attachment[];
  replies?: Reply[];
  reactions?: Reaction[];
}

interface Topic {
  id: string;
  title: string;
  content: string;
  author: Author;
  category: string;
  tags: string[];
  isPinned: boolean;
  isLocked: boolean;
  views: number;
  deck?: any;
  attachments?: Attachment[];
  createdAt: string;
  updatedAt: string;
  replies: Reply[];
  likes: { userId: string }[];
  dislikes: { userId: string }[];
}

export default function ForumTopicPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { data: session } = useSession();
  const [topic, setTopic] = useState<Topic | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [replyContent, setReplyContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [showEmotePicker, setShowEmotePicker] = useState<string | null>(null);
  const [replyReactions, setReplyReactions] = useState<Record<string, Reaction[]>>({});
  const [collapsedReplies, setCollapsedReplies] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchTopic();
  }, [id]);

  useEffect(() => {
    // Fetch reactions for all replies
    if (topic) {
      const fetchAllReactions = async () => {
        const reactions: Record<string, Reaction[]> = {};
        const replyIds = getAllReplyIds(topic.replies);
        console.log('Fetching reactions for reply IDs:', replyIds);

        await Promise.all(
          replyIds.map(async (replyId) => {
            try {
              const response = await fetch(`/api/forum/replies/${replyId}/reactions`);
              if (response.ok) {
                const data = await response.json();
                console.log(`Reactions for ${replyId}:`, data.reactions);
                reactions[replyId] = data.reactions || [];
              }
            } catch (error) {
              console.error(`Error fetching reactions for reply ${replyId}:`, error);
            }
          })
        );

        console.log('All reactions loaded:', reactions);
        setReplyReactions(reactions);
      };

      fetchAllReactions();
    }
  }, [topic]);

  const getAllReplyIds = (replies: Reply[]): string[] => {
    let ids: string[] = [];
    replies.forEach(reply => {
      ids.push(reply.id);
      if (reply.replies && reply.replies.length > 0) {
        ids = ids.concat(getAllReplyIds(reply.replies));
      }
    });
    return ids;
  };

  const fetchTopic = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/forum/topics/${id}`);
      const data = await response.json();

      if (response.ok) {
        setTopic(data.topic);
      } else {
        console.error('Topic not found');
      }
    } catch (error) {
      console.error('Error fetching topic:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyContent.trim() || !session) return;

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/forum/replies', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: replyContent,
          topicId: id,
          parentId: replyingTo,
        }),
      });

      if (response.ok) {
        setReplyContent('');
        setReplyingTo(null);
        fetchTopic(); // Refresh to show new reply
      }
    } catch (error) {
      console.error('Error submitting reply:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLikeTopic = async () => {
    if (!session || !topic) return;

    const userId = (session.user as any)?.id;
    const isLiked = topic.likes.some(like => like.userId === userId);

    // Optimistically update UI
    setTopic({
      ...topic,
      likes: isLiked
        ? topic.likes.filter(like => like.userId !== userId)
        : [...topic.likes, { userId }],
    });

    try {
      await fetch('/api/forum/likes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ topicId: topic.id }),
      });
    } catch (error) {
      console.error('Error liking topic:', error);
      // Revert on error
      fetchTopic();
    }
  };

  const handleLikeReply = async (replyId: string) => {
    if (!session || !topic) return;

    const userId = (session.user as any)?.id;

    // Function to update reply likes recursively
    const updateReplyLikes = (replies: Reply[]): Reply[] => {
      return replies.map(reply => {
        if (reply.id === replyId) {
          const isLiked = reply.likes.some(like => like.userId === userId);
          return {
            ...reply,
            likes: isLiked
              ? reply.likes.filter(like => like.userId !== userId)
              : [...reply.likes, { userId }],
          };
        }
        if (reply.replies && reply.replies.length > 0) {
          return {
            ...reply,
            replies: updateReplyLikes(reply.replies),
          };
        }
        return reply;
      });
    };

    // Optimistically update UI
    setTopic({
      ...topic,
      replies: updateReplyLikes(topic.replies),
    });

    try {
      await fetch('/api/forum/likes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ replyId }),
      });
    } catch (error) {
      console.error('Error liking reply:', error);
      // Revert on error
      fetchTopic();
    }
  };

  const handleDislikeTopic = async () => {
    if (!session || !topic) return;

    const userId = (session.user as any)?.id;
    const isDisliked = topic.dislikes.some(dislike => dislike.userId === userId);

    // Optimistically update UI (and remove like if exists)
    setTopic({
      ...topic,
      dislikes: isDisliked
        ? topic.dislikes.filter(dislike => dislike.userId !== userId)
        : [...topic.dislikes, { userId }],
      likes: isDisliked ? topic.likes : topic.likes.filter(like => like.userId !== userId),
    });

    try {
      await fetch('/api/forum/dislikes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ topicId: topic.id }),
      });
    } catch (error) {
      console.error('Error disliking topic:', error);
      // Revert on error
      fetchTopic();
    }
  };

  const handleDislikeReply = async (replyId: string) => {
    if (!session || !topic) return;

    const userId = (session.user as any)?.id;

    // Function to update reply dislikes recursively
    const updateReplyDislikes = (replies: Reply[]): Reply[] => {
      return replies.map(reply => {
        if (reply.id === replyId) {
          const isDisliked = reply.dislikes.some(dislike => dislike.userId === userId);
          return {
            ...reply,
            dislikes: isDisliked
              ? reply.dislikes.filter(dislike => dislike.userId !== userId)
              : [...reply.dislikes, { userId }],
            likes: isDisliked ? reply.likes : reply.likes.filter(like => like.userId !== userId),
          };
        }
        if (reply.replies && reply.replies.length > 0) {
          return {
            ...reply,
            replies: updateReplyDislikes(reply.replies),
          };
        }
        return reply;
      });
    };

    // Optimistically update UI
    setTopic({
      ...topic,
      replies: updateReplyDislikes(topic.replies),
    });

    try {
      await fetch('/api/forum/dislikes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ replyId }),
      });
    } catch (error) {
      console.error('Error disliking reply:', error);
      // Revert on error
      fetchTopic();
    }
  };

  const handleAddReaction = async (replyId: string, emote: Emote) => {
    if (!session) return;

    // Check if user already reacted with this emote
    const currentReactions = replyReactions[replyId] || [];
    const existingReaction = currentReactions.find(r => r.emoteId === emote.id);
    const userAlreadyReacted = existingReaction?.users.some(u => u.id === (session.user as any)?.id);

    // If user already reacted with this emote, remove it instead
    if (userAlreadyReacted) {
      await handleRemoveReaction(replyId, emote.id);
      return;
    }

    try {
      const response = await fetch(`/api/forum/replies/${replyId}/reactions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ emoteId: emote.id }),
      });

      if (response.ok) {
        // Refresh reactions for this reply
        const reactionsResponse = await fetch(`/api/forum/replies/${replyId}/reactions`);
        if (reactionsResponse.ok) {
          const data = await reactionsResponse.json();
          setReplyReactions(prev => ({
            ...prev,
            [replyId]: data.reactions || [],
          }));
        }
      }
    } catch (error) {
      console.error('Error adding reaction:', error);
    }
  };

  const handleRemoveReaction = async (replyId: string, emoteId: string) => {
    if (!session) return;

    try {
      const response = await fetch(`/api/forum/replies/${replyId}/reactions?emoteId=${emoteId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        // Refresh reactions for this reply
        const reactionsResponse = await fetch(`/api/forum/replies/${replyId}/reactions`);
        if (reactionsResponse.ok) {
          const data = await reactionsResponse.json();
          setReplyReactions(prev => ({
            ...prev,
            [replyId]: data.reactions || [],
          }));
        }
      }
    } catch (error) {
      console.error('Error removing reaction:', error);
    }
  };

  const toggleCollapseReply = (replyId: string) => {
    setCollapsedReplies(prev => {
      const newSet = new Set(prev);
      if (newSet.has(replyId)) {
        newSet.delete(replyId);
      } else {
        newSet.add(replyId);
      }
      return newSet;
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${month}/${day}/${year} ${hours}:${minutes}`;
  };

  const renderReply = (reply: Reply, depth: number = 0) => {
    const isLiked = session && reply.likes.some(like => like.userId === (session.user as any)?.id);
    const isDisliked = session && reply.dislikes.some(dislike => dislike.userId === (session.user as any)?.id);
    const isCollapsed = collapsedReplies.has(reply.id);
    const hasReplies = reply.replies && reply.replies.length > 0;

    return (
      <div key={reply.id} className={`${depth > 0 ? 'ml-8 mt-3' : ''}`}>
        <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700">
          {/* Author Info */}
          <div className="flex items-start gap-3 mb-3">
            <Link href={`/profile/${reply.author.id}`} className="flex-shrink-0 hover:opacity-80 transition-opacity">
              {reply.author.image ? (
                <Avatar
                  src={reply.author.image}
                  alt={reply.author.name || 'User'}
                  size={40}
                  className="w-10 h-10 rounded-full object-cover"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-sm font-bold">
                  {(reply.author.name || 'A')[0].toUpperCase()}
                </div>
              )}
            </Link>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <Link href={`/profile/${reply.author.id}`} className="font-bold text-white hover:text-cyan-400 transition-colors">
                  {reply.author.name || 'Anonymous'}
                </Link>
                {reply.author.level && (
                  <span className="text-xs bg-cyan-500/20 text-cyan-400 px-2 py-0.5 rounded">
                    Lvl {reply.author.level}
                  </span>
                )}
                {reply.author.displayTitle && (
                  <span className="text-xs text-purple-400">• {reply.author.displayTitle}</span>
                )}
              </div>
              <span className="text-xs text-gray-500">{formatDate(reply.createdAt)}</span>
            </div>
          </div>

          {/* Reply Content */}
          <p className="text-gray-300 whitespace-pre-wrap mb-3">{reply.content}</p>

          {/* Reply Actions */}
          <div className="flex items-center gap-4 text-sm">
            <button
              onClick={() => handleLikeReply(reply.id)}
              disabled={!session}
              className={`flex items-center gap-1 ${
                isLiked ? 'text-red-400' : 'text-gray-400 hover:text-red-400'
              } transition-colors disabled:opacity-50`}
            >
              {isLiked ? '❤️' : '🤍'} {reply.likes.length}
            </button>
            <button
              onClick={() => handleDislikeReply(reply.id)}
              disabled={!session}
              className={`flex items-center gap-1 ${
                isDisliked ? 'text-purple-400' : 'text-gray-400 hover:text-purple-400'
              } transition-colors disabled:opacity-50`}
            >
              👎 {reply.dislikes.length}
            </button>
            <button
              onClick={() => setReplyingTo(reply.id)}
              disabled={!session || topic?.isLocked}
              className="text-gray-400 hover:text-cyan-400 transition-colors disabled:opacity-50"
            >
              💬 Reply
            </button>
            {hasReplies && (
              <button
                onClick={() => toggleCollapseReply(reply.id)}
                className="text-gray-400 hover:text-cyan-400 transition-all duration-200 text-xs font-semibold"
                title={isCollapsed ? 'Expand replies' : 'Collapse replies'}
              >
                <span className="inline-block transition-transform duration-200">
                  {isCollapsed ? `[+] Show ${reply.replies?.length} ${reply.replies?.length === 1 ? 'reply' : 'replies'}` : `[−] Hide replies`}
                </span>
              </button>
            )}
            <div className="relative">
              <button
                onClick={() => setShowEmotePicker(showEmotePicker === reply.id ? null : reply.id)}
                disabled={!session}
                className="text-gray-400 hover:text-cyan-400 transition-colors disabled:opacity-50"
              >
                Emotes
              </button>
              {showEmotePicker === reply.id && (
                <EmotePicker
                  onSelect={(emote) => handleAddReaction(reply.id, emote)}
                  onClose={() => setShowEmotePicker(null)}
                />
              )}
            </div>
          </div>

          {/* Reactions Display */}
          {replyReactions[reply.id] && replyReactions[reply.id].length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {replyReactions[reply.id].map((reaction) => {
                const userReacted = session && reaction.users.some(u => u.id === (session.user as any)?.id);
                const emoteData = emotes.find(e => e.id === reaction.emoteId);
                return (
                  <button
                    key={reaction.emoteId}
                    onClick={() => {
                      if (userReacted) {
                        handleRemoveReaction(reply.id, reaction.emoteId);
                      } else {
                        // Find the emote data from emotes array
                        const emote = emotes.find(e => e.id === reaction.emoteId);
                        if (emote) {
                          handleAddReaction(reply.id, emote);
                        }
                      }
                    }}
                    disabled={!session}
                    className={`group relative flex items-center gap-1 px-2 py-1 rounded-lg transition-all ${
                      userReacted
                        ? 'bg-cyan-500/30 border-2 border-cyan-500'
                        : 'bg-slate-800/50 border-2 border-slate-700 hover:border-cyan-500/50'
                    }`}
                  >
                    <img
                      src={emoteData?.path || `/emotes/${reaction.emoteId}.png`}
                      alt={emoteData?.displayName || ''}
                      className="w-5 h-5"
                      style={{ imageRendering: 'crisp-edges' }}
                    />
                    <span className="text-xs font-semibold text-gray-300">{reaction.count}</span>

                    {/* Tooltip with emote name and user list */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-slate-950 border border-cyan-500/30 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-10">
                      <div className="text-xs text-gray-300">
                        {emoteData && (
                          <div className="font-bold text-cyan-400 mb-1">{emoteData.displayName}</div>
                        )}
                        {reaction.users.map((user) => (
                          <div key={user.id}>{user.name}</div>
                        ))}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Reply Input (when replying to this comment) */}
          {replyingTo === reply.id && (
            <div className="mt-3 bg-slate-900/50 rounded-lg p-3 border border-cyan-500/30">
              <p className="text-xs text-cyan-400 mb-2">Replying to {reply.author.name}</p>
              <form onSubmit={handleSubmitReply} className="space-y-2">
                <textarea
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  placeholder="Write your reply..."
                  rows={3}
                  className="w-full bg-slate-800 border border-slate-700 focus:border-cyan-500 rounded-lg px-3 py-2 text-white text-sm outline-none resize-none"
                  autoFocus
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setReplyingTo(null);
                      setReplyContent('');
                    }}
                    className="px-3 py-1 text-sm bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || !replyContent.trim()}
                    className="px-3 py-1 text-sm bg-cyan-500 hover:bg-cyan-600 disabled:opacity-50 rounded-lg transition-colors"
                  >
                    {isSubmitting ? 'Posting...' : 'Post Reply'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Nested Replies - with smooth animation */}
          {reply.replies && reply.replies.length > 0 && (
            <div
              className={`overflow-hidden transition-all duration-300 ease-in-out ${
                isCollapsed ? 'max-h-0 opacity-0' : 'max-h-[10000px] opacity-100 mt-3'
              }`}
            >
              {reply.replies.map((nestedReply) => renderReply(nestedReply, depth + 1))}
            </div>
          )}
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-cyan-500 border-r-transparent"></div>
          <p className="text-gray-400 mt-4">Loading topic...</p>
        </div>
      </div>
    );
  }

  if (!topic) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Topic not found</h2>
          <button
            onClick={() => router.push('/forum')}
            className="text-cyan-400 hover:text-cyan-300"
          >
            ← Back to forum
          </button>
        </div>
      </div>
    );
  }

  const isTopicLiked = session && topic.likes.some(like => like.userId === (session.user as any)?.id);
  const isTopicDisliked = session && topic.dislikes.some(dislike => dislike.userId === (session.user as any)?.id);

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
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <BackButton href="/forum" label="Back to Forum" />
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Topic Header */}
          <div className="bg-slate-900/50 backdrop-blur-xl rounded-xl border-2 border-slate-700 p-6 mb-6">
            {/* Category & Tags */}
            <div className="flex items-center gap-2 mb-3">
              <span className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-lg text-sm font-semibold">
                {topic.category}
              </span>
              {topic.isPinned && <span className="text-amber-400">📌 Pinned</span>}
              {topic.isLocked && <span className="text-red-400">🔒 Locked</span>}
            </div>

            {/* Title */}
            <h1 className="text-3xl font-black text-white mb-4">{topic.title}</h1>

            {/* Author Info */}
            <div className="flex items-center gap-3 mb-4">
              <Link href={`/profile/${topic.author.id}`} className="hover:opacity-80 transition-opacity">
                {topic.author.image ? (
                  <Avatar
                    src={topic.author.image}
                    alt={topic.author.name || 'User'}
                    size={48}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-lg font-bold">
                    {(topic.author.name || 'A')[0].toUpperCase()}
                  </div>
                )}
              </Link>
              <div>
                <div className="flex items-center gap-2">
                  <Link href={`/profile/${topic.author.id}`} className="font-bold text-white hover:text-cyan-400 transition-colors">
                    {topic.author.name || 'Anonymous'}
                  </Link>
                  {topic.author.level && (
                    <span className="text-xs bg-cyan-500/20 text-cyan-400 px-2 py-0.5 rounded">
                      Lvl {topic.author.level}
                    </span>
                  )}
                  {topic.author.displayTitle && (
                    <span className="text-xs text-purple-400">• {topic.author.displayTitle}</span>
                  )}
                </div>
                <span className="text-sm text-gray-500">{formatDate(topic.createdAt)}</span>
              </div>
            </div>

            {/* Content */}
            <div className="prose prose-invert max-w-none mb-4">
              <p className="text-gray-300 whitespace-pre-wrap">{topic.content}</p>
            </div>

            {/* Attachments */}
            {topic.attachments && topic.attachments.length > 0 && (
              <div className="mb-4 space-y-3">
                {topic.attachments.map((attachment, index) => (
                  <div key={index} className="rounded-xl overflow-hidden border border-slate-700">
                    {attachment.type.startsWith('image/') ? (
                      <img
                        src={attachment.data}
                        alt={attachment.name}
                        className="w-full max-h-96 object-contain bg-slate-800"
                      />
                    ) : (
                      <video
                        controls
                        className="w-full max-h-96 bg-slate-800"
                        src={attachment.data}
                      />
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Deck Display */}
            {topic.deck && topic.deck.cards && (
              <DeckDisplay deck={topic.deck} />
            )}

            {/* Tags */}
            {topic.tags && topic.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4 mt-4">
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

            {/* Stats & Actions */}
            <div className="flex items-center gap-6 text-sm border-t border-slate-700 pt-4">
              <button
                onClick={handleLikeTopic}
                disabled={!session}
                className={`flex items-center gap-1 ${
                  isTopicLiked ? 'text-red-400' : 'text-gray-400 hover:text-red-400'
                } transition-colors disabled:opacity-50`}
              >
                {isTopicLiked ? '❤️' : '🤍'} {topic.likes.length}
              </button>
              <button
                onClick={handleDislikeTopic}
                disabled={!session}
                className={`flex items-center gap-1 ${
                  isTopicDisliked ? 'text-purple-400' : 'text-gray-400 hover:text-purple-400'
                } transition-colors disabled:opacity-50`}
              >
                👎 {topic.dislikes.length}
              </button>
              <span className="text-gray-400">💬 {topic.replies.length} replies</span>
              <span className="text-gray-400">👁️ {topic.views} views</span>
            </div>
          </div>

          {/* Replies Section */}
          <div className="mb-6">
            <h2 className="text-xl font-bold mb-4">Replies ({topic.replies.length})</h2>
            <div className="space-y-4">
              {topic.replies.map((reply) => renderReply(reply))}
            </div>
          </div>

          {/* Add Reply Form */}
          {!topic.isLocked && (
            <div className="bg-slate-900/50 backdrop-blur-xl rounded-xl border-2 border-slate-700 p-6">
              <h3 className="text-lg font-bold mb-3">Add a Reply</h3>
              {session ? (
                <form onSubmit={handleSubmitReply} className="space-y-3">
                  <textarea
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                    placeholder="Share your thoughts..."
                    rows={5}
                    className="w-full bg-slate-800 border-2 border-slate-700 focus:border-cyan-500 rounded-xl px-4 py-3 text-white outline-none resize-none"
                  />
                  <button
                    type="submit"
                    disabled={isSubmitting || !replyContent.trim()}
                    className="bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl font-bold transition-all duration-200 shadow-lg shadow-cyan-500/30"
                  >
                    {isSubmitting ? 'Posting...' : 'Post Reply'}
                  </button>
                </form>
              ) : (
                <p className="text-gray-400">
                  Please sign in to reply to this topic.
                </p>
              )}
            </div>
          )}

          {topic.isLocked && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-center">
              <p className="text-red-400 font-semibold">🔒 This topic is locked and no longer accepts replies.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
