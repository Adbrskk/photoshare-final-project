import { Router } from 'express';
import { getMessages, getConversations } from '../controllers/messageController';
import { protect } from '../middlewares/authMiddleware';

const router = Router();

router.get('/conversations', protect, getConversations);
router.get('/:userId', protect, getMessages);

export default router;
