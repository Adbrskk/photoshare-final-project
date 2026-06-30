import { Response } from 'express';
import User from '../models/User';
import Post from '../models/Post';
import Follow from '../models/Follow';
import { AuthRequest } from '../middlewares/authMiddleware';

export const getProfile = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'Користувача не знайдено' });

    const postsCount = await Post.countDocuments({ author: user._id });
    const followersCount = await Follow.countDocuments({ following: user._id });
    const followingCount = await Follow.countDocuments({ follower: user._id });

    let isFollowing = false;
    if (req.user) {
      const follow = await Follow.findOne({ follower: req.user.id, following: user._id });
      isFollowing = !!follow;
    }

    res.json({
      ...user.toObject(),
      postsCount,
      followersCount,
      followingCount,
      isFollowing,
    });
  } catch (err) {
    res.status(500).json({ message: 'Помилка сервера' });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    const { fullName, bio, avatar, username, website } = req.body;
    const user = await User.findById(req.user?.id);

    if (!user) return res.status(404).json({ message: 'Не знайдено' });

    if (fullName) user.fullName = fullName;
    if (bio !== undefined) {
      if (String(bio).length > 150) {
        return res.status(400).json({ message: 'About must be 150 characters or less' });
      }
      user.bio = bio;
    }
    if (website !== undefined) user.website = String(website).trim();
    if (avatar) user.avatar = avatar;
    if (username) {
      const normalized = String(username).trim().toLowerCase();
      const taken = await User.findOne({ username: normalized, _id: { $ne: user._id } });
      if (taken) return res.status(400).json({ message: 'This username is already taken.' });
      user.username = normalized;
    }

    await user.save();
    const updated = await User.findById(user._id).select('-password');
    res.json(updated);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Помилка сервера' });
  }
};
