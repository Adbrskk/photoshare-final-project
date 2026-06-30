import { Response } from 'express';
import mongoose from 'mongoose';
import User from '../models/User';
import Follow from '../models/Follow';
import { AuthRequest } from '../middlewares/authMiddleware';

async function withFollowStatus(users: any[], userId?: string) {
  return Promise.all(
    users.map(async (user) => {
      let isFollowing = false;
      if (userId) {
        const follow = await Follow.findOne({
          follower: userId,
          following: user._id,
        });
        isFollowing = !!follow;
      }
      return { ...user, isFollowing };
    })
  );
}

export const getSuggestedUsers = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id as string;
    const follows = await Follow.find({ follower: userId });
    const excludeIds = [
      new mongoose.Types.ObjectId(userId),
      ...follows.map((f) => f.following),
    ];

    const users = await User.aggregate([
      { $match: { _id: { $nin: excludeIds } } },
      { $sample: { size: 3 } },
      { $project: { password: 0 } },
    ]);

    res.json(users.map((u) => ({ ...u, isFollowing: false })));
  } catch (err) {
    res.status(500).json({ message: 'Помилка сервера' });
  }
};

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

    const result = await withFollowStatus(
      users.map((u) => u.toObject()),
      req.user?.id
    );

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: 'Помилка сервера' });
  }
};
