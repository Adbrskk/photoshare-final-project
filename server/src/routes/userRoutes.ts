import { Router } from 'express';
import { getProfile, updateProfile } from '../controllers/userController';
import { protect } from '../middlewares/authMiddleware';

const router = Router();

router.get('/:id', protect, getProfile);
router.put('/profile', protect, updateProfile);

export default router;
