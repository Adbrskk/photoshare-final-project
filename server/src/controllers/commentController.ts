import { Response } from 'express';
import Comment from '../models/Comment';
import Notification from '../models/Notification';
import Post from '../models/Post';
import { AuthRequest } from '../middlewares/authMiddleware';

export const addComment = async (req: AuthRequest, res: Response) => {
  try {
    const { text } = req.body;
    const postId = String(req.params.postId);

    if (!text) return res.status(400).json({ message: 'Введіть коментар' });

    const comment = await Comment.create({
      user: req.user?.id,
      post: postId,
      text,
    });

    const post = await Post.findById(postId);
    if (post && post.author.toString() !== req.user?.id) {
      await Notification.create({
        recipient: post.author,
        sender: req.user?.id,
        type: 'comment',
        post: postId,
      });
    }

    const populated = await comment.populate('user', 'username avatar');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: 'Помилка сервера' });
  }
};

export const getComments = async (req: AuthRequest, res: Response) => {
  try {
    const comments = await Comment.find({ post: req.params.postId })
      .populate('user', 'username avatar fullName')
      .sort({ createdAt: -1 });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ message: 'Помилка сервера' });
  }
};

export const deleteComment = async (req: AuthRequest, res: Response) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Не знайдено' });

    if (comment.user.toString() !== req.user?.id) {
      return res.status(403).json({ message: 'Немає доступу' });
    }

    await comment.deleteOne();
    res.json({ message: 'Видалено' });
  } catch (err) {
    res.status(500).json({ message: 'Помилка сервера' });
  }
};
