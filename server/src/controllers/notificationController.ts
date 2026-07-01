import { Response } from 'express';
import Notification from '../models/Notification';
import { AuthRequest } from '../middlewares/authMiddleware';

export const getNotifications = async (req: AuthRequest, res: Response) => {
  try {
    const notifications = await Notification.find({ recipient: req.user?.id })
      .populate('sender', 'username avatar')
      .populate('post', 'image _id')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: 'Помилка сервера' });
  }
};

export const markAsRead = async (req: AuthRequest, res: Response) => {
  try {
    await Notification.updateMany({ recipient: req.user?.id, read: false }, { read: true });
    res.json({ message: 'OK' });
  } catch (err) {
    res.status(500).json({ message: 'Помилка сервера' });
  }
};

export const getUnreadCount = async (req: AuthRequest, res: Response) => {
  try {
    const count = await Notification.countDocuments({
      recipient: req.user?.id,
      read: false,
    });
    res.json({ count });
  } catch (err) {
    res.status(500).json({ message: 'Помилка сервера' });
  }
};
