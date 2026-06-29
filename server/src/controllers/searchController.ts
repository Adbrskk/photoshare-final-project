import { Response } from 'express';
import User from '../models/User';
import Follow from '../models/Follow';
import { AuthRequest } from '../middlewares/authMiddleware';

export const searchUsers = async (req: AuthRequest, res: Response) => {
  try {
    const q = (req.query.q as string) || '';
    if (!q.trim()) return res.json([]);

    const users = await User.find({
      $or: [
        { username: { $regex: q, $options: 'i' } },
        { fullName: { $regex: q, $options: 'i' } },
      ],
    })
      .select('-password')
      .limit(20);

    const result = await Promise.all(
      users.map(async (user) => {
        let isFollowing = false;
        if (req.user) {
          const follow = await Follow.findOne({
            follower: req.user.id,
            following: user._id,
          });
          isFollowing = !!follow;
        }
        return { ...user.toObject(), isFollowing };
      })
    );

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: 'Помилка сервера' });
  }
};
