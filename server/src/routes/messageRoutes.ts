import { Router } from 'express';
import { getMessages, getConversations, getUnreadCount, markMessagesRead } from '../controllers/messageController';
import { protect } from '../middlewares/authMiddleware';

const router = Router();

router.get('/conversations', protect, getConversations);
router.get('/unread-count', protect, getUnreadCount);
router.put('/read/:userId', protect, markMessagesRead);
router.get('/:userId', protect, getMessages);

export default router;
