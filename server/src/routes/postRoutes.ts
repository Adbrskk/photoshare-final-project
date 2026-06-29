import { Router } from 'express';
import {
  createPost,
  getFeed,
  getUserPosts,
  getPost,
  updatePost,
  deletePost,
  getExplore,
} from '../controllers/postController';
import { protect } from '../middlewares/authMiddleware';

const router = Router();

router.get('/feed', protect, getFeed);
router.get('/explore', protect, getExplore);
router.get('/user/:userId', protect, getUserPosts);
router.get('/:id', protect, getPost);
router.post('/', protect, createPost);
router.put('/:id', protect, updatePost);
router.delete('/:id', protect, deletePost);

export default router;
