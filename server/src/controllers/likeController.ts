import { Response } from 'express';
import Like from '../models/Like';
import Notification from '../models/Notification';
import Post from '../models/Post';
import { AuthRequest } from '../middlewares/authMiddleware';

export const toggleLike = async (req: AuthRequest, res: Response) => {
  try {
    const postId = String(req.params.postId);
    const existing = await Like.findOne({ user: req.user?.id, post: postId });

    if (existing) {
      await existing.deleteOne();
      return res.json({ liked: false });
    }

    await Like.create({ user: req.user?.id, post: postId });

    const post = await Post.findById(postId);
    if (post && post.author.toString() !== req.user?.id) {
      const exists = await Notification.exists({
        recipient: post.author,
        sender: req.user?.id,
        type: 'like',
        post: postId,
      });
      if (!exists) {
        await Notification.create({
          recipient: post.author,
          sender: req.user?.id,
          type: 'like',
          post: postId,
        });
      }
    }

    res.json({ liked: true });
  } catch (err) {
    res.status(500).json({ message: 'Помилка сервера' });
  }
};

export const getLikes = async (req: AuthRequest, res: Response) => {
  try {
    const likes = await Like.find({ post: req.params.postId }).populate('user', 'username avatar');
    res.json(likes);
  } catch (err) {
    res.status(500).json({ message: 'Помилка сервера' });
  }
};
