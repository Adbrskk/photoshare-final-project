import { Response } from 'express';
import Follow from '../models/Follow';
import Notification from '../models/Notification';
import { AuthRequest } from '../middlewares/authMiddleware';

export const followUser = async (req: AuthRequest, res: Response) => {
  try {
    const userId = String(req.params.userId);

    if (userId === req.user?.id) {
      return res.status(400).json({ message: 'Не можна підписатись на себе' });
    }

    const exists = await Follow.findOne({ follower: req.user?.id, following: userId });
    if (exists) {
      await exists.deleteOne();
      return res.json({ following: false });
    }

    await Follow.create({ follower: req.user?.id, following: userId });

    await Notification.create({
      recipient: userId,
      sender: req.user?.id,
      type: 'follow',
    });

    res.json({ following: true });
  } catch (err) {
    res.status(500).json({ message: 'Помилка сервера' });
  }
};

export const getFollowers = async (req: AuthRequest, res: Response) => {
  try {
    const follows = await Follow.find({ following: req.params.userId }).populate(
      'follower',
      'username avatar fullName'
    );
    res.json(follows.map((f) => f.follower));
  } catch (err) {
    res.status(500).json({ message: 'Помилка сервера' });
  }
};

export const getFollowing = async (req: AuthRequest, res: Response) => {
  try {
    const follows = await Follow.find({ follower: req.params.userId }).populate(
      'following',
      'username avatar fullName'
    );
    res.json(follows.map((f) => f.following));
  } catch (err) {
    res.status(500).json({ message: 'Помилка сервера' });
  }
};
