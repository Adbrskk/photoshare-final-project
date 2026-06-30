import { Router } from 'express';
import { register, login, forgotPassword, resetPassword, getMe, checkUsername } from '../controllers/authController';
import { protect } from '../middlewares/authMiddleware';

const router = Router();

router.get('/check-username', checkUsername);
router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.put('/reset-password/:token', resetPassword);
router.get('/me', protect, getMe);

export default router;
