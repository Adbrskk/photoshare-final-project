import { Router } from 'express';
import { toggleLike, getLikes } from '../controllers/likeController';
import { protect } from '../middlewares/authMiddleware';

const router = Router();

router.post('/:postId', protect, toggleLike);
router.get('/:postId', protect, getLikes);

export default router;
