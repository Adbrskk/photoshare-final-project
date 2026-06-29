import { Router } from 'express';
import { addComment, getComments, deleteComment } from '../controllers/commentController';
import { protect } from '../middlewares/authMiddleware';

const router = Router();

router.get('/:postId', protect, getComments);
router.post('/:postId', protect, addComment);
router.delete('/:id', protect, deleteComment);

export default router;
