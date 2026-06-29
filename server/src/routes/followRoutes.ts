import { Router } from 'express';
import { followUser, getFollowers, getFollowing } from '../controllers/followController';
import { protect } from '../middlewares/authMiddleware';

const router = Router();

router.post('/:userId', protect, followUser);
router.get('/:userId/followers', protect, getFollowers);
router.get('/:userId/following', protect, getFollowing);

export default router;
