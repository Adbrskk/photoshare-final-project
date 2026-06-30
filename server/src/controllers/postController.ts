import { Response } from 'express';
import Post from '../models/Post';
import Like from '../models/Like';
import Comment from '../models/Comment';
import Follow from '../models/Follow';
import { AuthRequest } from '../middlewares/authMiddleware';

const DISCOVERY_POSTS = 4;
const FOLLOWING_FEED_LIMIT = 8;

async function pickFeaturedAuthor(viewerId: string) {
  const rows = await Post.aggregate([
    { $group: { _id: '$author', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  const others = rows.filter((row) => row._id.toString() !== viewerId);
  if (others.length === 0) return null;

  const withFour = others.filter((row) => row.count >= DISCOVERY_POSTS);
  const pool = withFour.length > 0 ? withFour : others;
  const hash = [...viewerId].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  return pool[hash % pool.length]._id;
}

async function attachPostStats(posts: any[], userId?: string) {
  return Promise.all(
    posts.map(async (post) => {
      const likesCount = await Like.countDocuments({ post: post._id });
      const commentsCount = await Comment.countDocuments({ post: post._id });
      const latestComment = await Comment.findOne({ post: post._id })
        .sort({ createdAt: -1 })
        .populate('user', 'username');

      let isLiked = false;
      let isFollowingAuthor = false;

      if (userId) {
        const like = await Like.findOne({ user: userId, post: post._id });
        isLiked = !!like;

        if (post.author._id.toString() !== userId) {
          const follow = await Follow.findOne({
            follower: userId,
            following: post.author._id,
          });
          isFollowingAuthor = !!follow;
        }
      }

      return {
        ...post.toObject(),
        likesCount,
        commentsCount,
        isLiked,
        isFollowingAuthor,
        recentComment: latestComment
          ? {
              username: (latestComment.user as any).username,
              text: latestComment.text,
            }
          : null,
      };
    })
  );
}

export const createPost = async (req: AuthRequest, res: Response) => {
  try {
    const { image, caption } = req.body;

    if (!image) {
      return res.status(400).json({ message: 'Додайте зображення' });
    }

    const post = await Post.create({
      author: req.user?.id,
      image,
      caption: caption || '',
    });

    const populated = await post.populate('author', 'username avatar fullName');
    res.status(201).json(populated);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Помилка сервера' });
  }
};

export const getFeed = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id as string;
    const followCount = await Follow.countDocuments({ follower: userId });

    let posts;

    if (followCount === 0) {
      const featuredAuthorId = await pickFeaturedAuthor(userId);
      posts = featuredAuthorId
        ? await Post.find({ author: featuredAuthorId })
            .sort({ createdAt: -1 })
            .limit(DISCOVERY_POSTS)
            .populate('author', 'username avatar fullName')
        : [];
    } else {
      const follows = await Follow.find({ follower: userId });
      const followingIds = follows.map((f) => f.following);

      posts = await Post.find({ author: { $in: followingIds } })
        .sort({ createdAt: -1 })
        .limit(FOLLOWING_FEED_LIMIT)
        .populate('author', 'username avatar fullName');
    }

    const postsWithStats = await attachPostStats(posts, userId);
    res.json(postsWithStats);
  } catch (err) {
    res.status(500).json({ message: 'Помилка сервера' });
  }
};

export const getUserPosts = async (req: AuthRequest, res: Response) => {
  try {
    const posts = await Post.find({ author: req.params.userId })
      .sort({ createdAt: -1 })
      .populate('author', 'username avatar fullName');

    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: 'Помилка сервера' });
  }
};

export const getPost = async (req: AuthRequest, res: Response) => {
  try {
    const post = await Post.findById(req.params.id).populate('author', 'username avatar fullName');
    if (!post) return res.status(404).json({ message: 'Пост не знайдено' });

    const likesCount = await Like.countDocuments({ post: post._id });
    const comments = await Comment.find({ post: post._id })
      .populate('user', 'username avatar')
      .sort({ createdAt: -1 });

    let isLiked = false;
    let isFollowingAuthor = false;
    if (req.user) {
      const like = await Like.findOne({ user: req.user.id, post: post._id });
      isLiked = !!like;
      if (post.author._id.toString() !== req.user.id) {
        const follow = await Follow.findOne({
          follower: req.user.id,
          following: post.author._id,
        });
        isFollowingAuthor = !!follow;
      }
    }

    res.json({
      ...post.toObject(),
      likesCount,
      commentsCount: comments.length,
      comments,
      isLiked,
      isFollowingAuthor,
    });
  } catch (err) {
    res.status(500).json({ message: 'Помилка сервера' });
  }
};

export const updatePost = async (req: AuthRequest, res: Response) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Пост не знайдено' });

    if (post.author.toString() !== req.user?.id) {
      return res.status(403).json({ message: 'Немає доступу' });
    }

    const { caption, image } = req.body;
    if (caption !== undefined) post.caption = caption;
    if (image) post.image = image;

    await post.save();
    res.json(post);
  } catch (err) {
    res.status(500).json({ message: 'Помилка сервера' });
  }
};

export const deletePost = async (req: AuthRequest, res: Response) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Пост не знайдено' });

    if (post.author.toString() !== req.user?.id) {
      return res.status(403).json({ message: 'Немає доступу' });
    }

    await Like.deleteMany({ post: post._id });
    await Comment.deleteMany({ post: post._id });
    await post.deleteOne();

    res.json({ message: 'Пост видалено' });
  } catch (err) {
    res.status(500).json({ message: 'Помилка сервера' });
  }
};

export const getExplore = async (_req: AuthRequest, res: Response) => {
  try {
    const posts = await Post.aggregate([{ $sample: { size: 30 } }]);
    const ids = posts.map((p) => p._id);
    const populated = await Post.find({ _id: { $in: ids } }).populate('author', 'username avatar');
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: 'Помилка сервера' });
  }
};
