import { Router } from 'express';
import * as authController from '../controllers/authController.js';
import { authenticateToken, authorizeUser } from '../middleware/auth.js';

const router = Router();

router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/profile', authenticateToken, authorizeUser, authController.getProfile);

export default router;
