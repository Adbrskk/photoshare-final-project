import { Router } from 'express';
import { searchUsers } from '../controllers/searchController';
import { protect } from '../middlewares/authMiddleware';

const router = Router();

router.get('/', protect, searchUsers);

export default router;
