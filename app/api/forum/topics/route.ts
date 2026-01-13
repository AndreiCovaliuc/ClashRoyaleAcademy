import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/forum/topics - List all topics
export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const sortBy = searchParams.get('sortBy') || 'newest';

    const where: any = {};

    if (category && category !== 'all') {
      where.category = category;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Define sort order based on sortBy parameter
    let orderBy: any = [{ isPinned: 'desc' }];

    switch (sortBy) {
      case 'newest':
        orderBy.push({ createdAt: 'desc' });
        break;
      case 'oldest':
        orderBy.push({ createdAt: 'asc' });
        break;
      case 'views_asc':
        orderBy.push({ views: 'asc' });
        break;
      case 'views_desc':
        orderBy.push({ views: 'desc' });
        break;
      default:
        orderBy.push({ updatedAt: 'desc' });
    }

    const topics = await prisma.forumTopic.findMany({
      where,
      include: {
        author: {
          select: {
            id: true,
            name: true,
            image: true,
            level: true,
          },
        },
        replies: {
          select: {
            id: true,
          },
        },
        likes: {
          select: {
            id: true,
          },
        },
        dislikes: {
          select: {
            id: true,
          },
        },
      },
      orderBy,
    });

    // Format the response
    let formattedTopics = topics.map(topic => ({
      id: topic.id,
      title: topic.title,
      content: topic.content,
      author: topic.author.name || 'Anonymous',
      authorId: topic.author.id,
      authorImage: topic.author.image,
      authorLevel: topic.author.level,
      replies: topic.replies.length,
      views: topic.views,
      likes: topic.likes.length,
      dislikes: topic.dislikes.length,
      category: topic.category,
      tags: topic.tags,
      isPinned: topic.isPinned,
      isLocked: topic.isLocked,
      deck: topic.deck,
      attachments: topic.attachments,
      createdAt: topic.createdAt,
      updatedAt: topic.updatedAt,
      lastActivity: topic.updatedAt.toISOString(),
    }));

    // Sort by likes or dislikes if needed (since these are calculated fields)
    if (sortBy === 'likes_desc') {
      formattedTopics.sort((a, b) => b.likes - a.likes);
    } else if (sortBy === 'likes_asc') {
      formattedTopics.sort((a, b) => a.likes - b.likes);
    } else if (sortBy === 'dislikes_desc') {
      formattedTopics.sort((a, b) => b.dislikes - a.dislikes);
    } else if (sortBy === 'dislikes_asc') {
      formattedTopics.sort((a, b) => a.dislikes - b.dislikes);
    }

    return NextResponse.json({ topics: formattedTopics });
  } catch (error) {
    console.error('Error fetching topics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch topics' },
      { status: 500 }
    );
  }
}

// POST /api/forum/topics - Create a new topic
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { title, content, category, tags, deck, attachments } = await req.json();

    if (!title || !content || !category) {
      return NextResponse.json(
        { error: 'Title, content, and category are required' },
        { status: 400 }
      );
    }

    const topic = await prisma.forumTopic.create({
      data: {
        title,
        content,
        category,
        tags: tags || [],
        deck: deck || null,
        attachments: attachments || null,
        authorId: (session.user as any).id,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            image: true,
            level: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      topic: {
        id: topic.id,
        title: topic.title,
        content: topic.content,
        author: topic.author.name || 'Anonymous',
        authorId: topic.author.id,
        authorImage: topic.author.image,
        authorLevel: topic.author.level,
        category: topic.category,
        tags: topic.tags,
        deck: topic.deck,
        createdAt: topic.createdAt,
      },
    });
  } catch (error) {
    console.error('Error creating topic:', error);
    return NextResponse.json(
      { error: 'Failed to create topic' },
      { status: 500 }
    );
  }
}
