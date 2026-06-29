import { Response } from 'express';
import Message from '../models/Message';
import { AuthRequest } from '../middlewares/authMiddleware';

export const getMessages = async (req: AuthRequest, res: Response) => {
  try {
    const { userId } = req.params;
    const messages = await Message.find({
      $or: [
        { sender: req.user?.id, receiver: userId },
        { sender: userId, receiver: req.user?.id },
      ],
    })
      .sort({ createdAt: 1 })
      .populate('sender', 'username avatar')
      .populate('receiver', 'username avatar');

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
      .populate('sender', 'username avatar')
      .populate('receiver', 'username avatar');

    const seen = new Set<string>();
    const conversations = [];

    for (const msg of messages) {
      const otherId =
        msg.sender._id.toString() === req.user?.id
          ? msg.receiver._id.toString()
          : msg.sender._id.toString();

      if (!seen.has(otherId)) {
        seen.add(otherId);
        conversations.push({
          user: msg.sender._id.toString() === req.user?.id ? msg.receiver : msg.sender,
          lastMessage: msg,
        });
      }
    }

    res.json(conversations);
  } catch (err) {
    res.status(500).json({ message: 'Помилка сервера' });
  }
};
