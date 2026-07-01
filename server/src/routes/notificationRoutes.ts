import { Router } from 'express';
import {
  getNotifications,
  getUnreadCount,
  markAsRead,
} from '../controllers/notificationController';
import { protect } from '../middlewares/authMiddleware';

const router = Router();

router.get('/unread-count', protect, getUnreadCount);
router.get('/', protect, getNotifications);
router.put('/read', protect, markAsRead);

export default router;
