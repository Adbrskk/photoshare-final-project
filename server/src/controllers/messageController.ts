import { Response } from 'express';
import Message from '../models/Message';
import { AuthRequest } from '../middlewares/authMiddleware';

export const getUnreadCount = async (req: AuthRequest, res: Response) => {
  try {
    const count = await Message.countDocuments({
      receiver: req.user?.id,
      read: { $ne: true },
    });
    res.json({ count });
  } catch (err) {
    res.status(500).json({ message: 'Помилка сервера' });
  }
};

export const markMessagesRead = async (req: AuthRequest, res: Response) => {
  try {
    const { userId } = req.params;
    await Message.updateMany(
      { sender: userId, receiver: req.user?.id, read: { $ne: true } },
      { $set: { read: true } }
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: 'Помилка сервера' });
  }
};

export const getMessages = async (req: AuthRequest, res: Response) => {
  try {
    const { userId } = req.params;

    await Message.updateMany(
      { sender: userId, receiver: req.user?.id, read: { $ne: true } },
      { $set: { read: true } }
    );

    const messages = await Message.find({
      $or: [
        { sender: req.user?.id, receiver: userId },
        { sender: userId, receiver: req.user?.id },
      ],
    })
      .sort({ createdAt: 1 })
      .populate('sender', 'username avatar fullName')
      .populate('receiver', 'username avatar fullName');

    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: 'Помилка сервера' });
  }
};

export const getConversations = async (req: AuthRequest, res: Response) => {
  try {
    const messages = await Message.find({
      $or: [{ sender: req.user?.id }, { receiver: req.user?.id }],
    })
      .sort({ createdAt: -1 })
      .populate('sender', 'username avatar fullName')
      .populate('receiver', 'username avatar fullName');

    const seen = new Set<string>();
    const conversations = [];

    for (const msg of messages) {
      const otherId =
        msg.sender._id.toString() === req.user?.id
          ? msg.receiver._id.toString()
          : msg.sender._id.toString();

      if (!seen.has(otherId)) {
        seen.add(otherId);
        const unreadCount = await Message.countDocuments({
          sender: otherId,
          receiver: req.user?.id,
          read: { $ne: true },
        });
        conversations.push({
          user: msg.sender._id.toString() === req.user?.id ? msg.receiver : msg.sender,
          lastMessage: msg,
          unreadCount,
        });
      }
    }

    res.json(conversations);
  } catch (err) {
    res.status(500).json({ message: 'Помилка сервера' });
  }
};
