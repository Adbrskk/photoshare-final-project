import { Router } from 'express';
import { searchUsers, getSuggestedUsers } from '../controllers/searchController';
import { protect } from '../middlewares/authMiddleware';

const router = Router();

router.get('/suggested', protect, getSuggestedUsers);
router.get('/', protect, searchUsers);

export default router;
