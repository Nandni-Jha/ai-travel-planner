import { Router } from 'express';
import * as optimizerController from '../controllers/optimizerController.js';
import { authenticateToken, authorizeUser } from '../middleware/auth.js';

const router = Router();

router.get('/:tripId/optimize', authenticateToken, authorizeUser, optimizerController.optimizeTrip);

export default router;
